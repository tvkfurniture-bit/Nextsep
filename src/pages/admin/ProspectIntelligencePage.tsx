import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Compass,
  FilePlus2,
  Globe,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  ALL_PILLARS,
  classifyProspectQuadrant,
  PILLAR_META,
} from '../../config/constants';
import { useToast } from '../../context/ToastContext';
import { api, type ProspectDetailData } from '../../services/api';
import {
  DataTable,
  EmptyState,
  ErrorBanner,
  EvidenceBadge,
  LoadingState,
  Modal,
  ScoreBar,
  StatusPill,
} from '../../components/UI';
import {
  PillarRadarChart,
  ProspectQuadrantMatrix,
  ScoreExplainabilityWaterfall,
} from '../../components/OpportunityVisuals';
import type {
  EvidenceTier,
  OpportunityPillar,
  Prospect,
  ResearchFinding,
  ScoreBreakdown,
} from '../../types';

function parseJsonSafe<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const ProspectIntelligencePage: React.FC<{ onNavigate: (route: string) => void }> = ({
  onNavigate,
}) => {
  const toast = useToast();
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState<string>('');
  const [detail, setDetail] = useState<ProspectDetailData | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [scanning, setScanning] = useState(false);
  const [draftingBp, setDraftingBp] = useState(false);

  // Modals
  const [osmOpen, setOsmOpen] = useState(false);
  const [osmIndustry, setOsmIndustry] = useState('Consulting');
  const [osmLocation, setOsmLocation] = useState('');
  const [osmSize, setOsmSize] = useState('10-50');
  const [osmType, setOsmType] = useState('B2B');
  const [osmLimit, setOsmLimit] = useState(8);
  const [runningOsm, setRunningOsm] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newIndustry, setNewIndustry] = useState('B2B Services');
  const [newLocation, setNewLocation] = useState('');
  const [newSize, setNewSize] = useState('10-50');
  const [newType, setNewType] = useState('B2B');
  const [newWebsite, setNewWebsite] = useState('');

  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState(
    'company_name,industry,location,size_band,business_type,website_url\n'
  );

  const [findingOpen, setFindingOpen] = useState(false);
  const [fPillar, setFPillar] = useState<OpportunityPillar>('DIGITAL_PRESENCE');
  const [fTier, setFTier] = useState<EvidenceTier>('OBSERVATION');
  const [fTitle, setFTitle] = useState('');
  const [fDetail, setFDetail] = useState('');
  const [fSourceUrl, setFSourceUrl] = useState('');
  const [fWeight, setFWeight] = useState(3);

  // Promotion to verified modal
  const [promotingFinding, setPromotingFinding] = useState<ResearchFinding | null>(null);
  const [promotionSourceUrl, setPromotionSourceUrl] = useState('');

  const [prepBriefOpen, setPrepBriefOpen] = useState(false);

  const loadProspects = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.listProspects();
      setProspects(res.prospects || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load prospects.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDetail = useCallback(
    async (prospectId: string) => {
      if (!prospectId) return;
      setSelectedId(prospectId);
      setLoadingDetail(true);
      try {
        const res = await api.getProspectDetail(prospectId);
        setDetail(res);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Could not load prospect detail.');
      } finally {
        setLoadingDetail(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    void loadProspects();
  }, [loadProspects]);

  const filteredProspects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return prospects.filter((p) => {
      if (stageFilter !== 'ALL' && p.pipeline_stage !== stageFilter) return false;
      if (!q) return true;
      return (
        p.company_name.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      );
    });
  }, [prospects, searchQuery, stageFilter]);

  const handleOsmDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunningOsm(true);
    try {
      const res = await api.discoverProspectsOSM({
        industry: osmIndustry,
        location: osmLocation,
        size_band: osmSize,
        business_type: osmType,
        limit: osmLimit,
      });
      toast.success(`Discovered ${res.discoveredCount} business(es) via OpenStreetMap.`);
      setOsmOpen(false);
      await loadProspects();
      if (res.prospects[0]) {
        await loadDetail(res.prospects[0].prospect_id);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Discovery failed.');
    } finally {
      setRunningOsm(false);
    }
  };

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.createProspect({
        company_name: newCompany,
        industry: newIndustry,
        location: newLocation,
        size_band: newSize,
        business_type: newType,
        website_url: newWebsite,
      });
      toast.success(`Added ${created.company_name}.`);
      setAddOpen(false);
      setNewCompany('');
      setNewWebsite('');
      await loadProspects();
      await loadDetail(created.prospect_id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not create prospect.');
    }
  };

  const handleCsvImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      toast.warning('Include a header row and at least one data row.');
      return;
    }
    const headers = lines[0].split(',').map((h) => h.trim());
    const rows = lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] || '';
      });
      return obj;
    });

    try {
      const res = await api.importProspectsBatch(rows);
      toast.success(`Imported ${res.importedCount} prospect(s).`);
      setCsvOpen(false);
      await loadProspects();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'CSV import failed.');
    }
  };

  const handleScanWebsite = async () => {
    if (!detail) return;
    setScanning(true);
    try {
      const res = await api.scanProspectWebsite(detail.prospect.prospect_id);
      toast.success(
        res.scanned
          ? `4-Layer Scan completed (${res.aiSource || 'RULE_ENGINE'}).`
          : `Scan finished with note: ${res.error || 'HTTP check failed'}`
      );
      await loadProspects();
      await loadDetail(detail.prospect.prospect_id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Website scan failed.');
    } finally {
      setScanning(false);
    }
  };

  const handleAddFinding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    try {
      await api.addResearchFinding({
        prospect_id: detail.prospect.prospect_id,
        pillar: fPillar,
        evidence_tier: fTier,
        title: fTitle,
        detail: fDetail,
        source_url: fSourceUrl,
        source_type: 'ANALYST_ENTRY',
        impact_weight: fWeight,
      });
      toast.success('Research finding added and scores recalculated.');
      setFindingOpen(false);
      setFTitle('');
      setFDetail('');
      setFSourceUrl('');
      await loadProspects();
      await loadDetail(detail.prospect.prospect_id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add finding.');
    }
  };

  // Validates a finding WITHOUT altering evidence_tier (preserves provenance)
  const handleValidateFindingOnly = async (finding: ResearchFinding, status: 'HUMAN_VALIDATED' | 'DISPUTED') => {
    try {
      await api.validateFinding({
        finding_id: finding.finding_id,
        validation_status: status,
        promote_to_verified: false,
        source_url: finding.source_url,
      });
      toast.success(`Finding marked ${status}.`);
      await loadProspects();
      if (detail) await loadDetail(detail.prospect.prospect_id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Validation failed.');
    }
  };

  // Explicit Promotion to VERIFIED with verified source_url
  const handlePromoteToVerifiedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promotingFinding) return;
    try {
      await api.validateFinding({
        finding_id: promotingFinding.finding_id,
        validation_status: 'HUMAN_VALIDATED',
        promote_to_verified: true,
        source_url: promotionSourceUrl,
      });
      toast.success(`Finding promoted to VERIFIED with cited source.`);
      setPromotingFinding(null);
      setPromotionSourceUrl('');
      await loadProspects();
      if (detail) await loadDetail(detail.prospect.prospect_id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Promotion failed.');
    }
  };

  const handleGenerateBlueprint = async () => {
    if (!detail) return;
    setDraftingBp(true);
    try {
      const res = await api.generateBlueprint(detail.prospect.prospect_id);
      toast.success(`30/60/90 Blueprint drafted (${res.aiSource}). Review in Blueprints & Proposals.`);
      await loadDetail(detail.prospect.prospect_id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Blueprint generation failed.');
    } finally {
      setDraftingBp(false);
    }
  };

  if (loading) return <LoadingState label="Loading Prospect Intelligence database..." />;
  if (errorMsg) return <ErrorBanner message={errorMsg} onRetry={() => void loadProspects()} />;

  const activeFindings = (detail?.findings || []).filter(
    (f) => tierFilter === 'ALL' || f.evidence_tier === tierFilter
  );
  const parsedBreakdown = detail
    ? parseJsonSafe<ScoreBreakdown | null>(detail.prospect.score_breakdown_json, null)
    : null;
  const parsedChannels = detail
    ? parseJsonSafe<Record<string, boolean>>(detail.prospect.channels_detected_json, {})
    : {};
  const parsedSignals = detail
    ? parseJsonSafe<Record<string, unknown>>(detail.prospect.market_signals_json, {})
    : {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Action Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0 }}>Prospect Discovery &amp; Evidence Research</h2>
          <div className="text-xs text-muted">
            Discover targets, inspect 4-layer public website signals, separate verified facts from
            assumptions, and score fit vs confidence.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setOsmOpen(true)}>
            <Compass size={14} /> Free OSM Discovery
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAddOpen(true)}>
            <Plus size={14} /> Add Prospect
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCsvOpen(true)}>
            <Upload size={14} /> CSV Import
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void loadProspects()}>
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* 2x2 Matrix + Prospect Directory */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <ProspectQuadrantMatrix
          prospects={filteredProspects}
          selectedId={selectedId}
          onSelectProspect={(id) => void loadDetail(id)}
        />

        <div className="card">
          <div className="card-header">
            <strong>Prospects ({filteredProspects.length})</strong>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 9, top: 10, color: 'var(--text-muted)' }} />
                <input
                  className="form-input"
                  style={{ paddingLeft: '1.85rem', paddingTop: '0.35rem', paddingBottom: '0.35rem', width: 175 }}
                  placeholder="Search company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select
                className="form-select"
                style={{ width: 145, paddingTop: '0.35rem', paddingBottom: '0.35rem' }}
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
              >
                <option value="ALL">All Stages</option>
                <option value="DISCOVERED">Discovered</option>
                <option value="RESEARCHED">Researched</option>
                <option value="QUALIFIED">Qualified</option>
                <option value="BLUEPRINT_READY">Blueprint Ready</option>
                <option value="PROPOSAL_SENT">Proposal Sent</option>
                <option value="WON_CLIENT">Won Client</option>
              </select>
            </div>
          </div>
          <div className="card-body" style={{ maxHeight: 350, overflowY: 'auto' }}>
            <DataTable
              rows={filteredProspects}
              rowKey={(p) => p.prospect_id}
              emptyTitle="No prospects yet"
              emptyDescription="Use Free OSM Discovery, CSV Import, or Add Prospect to build your target pipeline."
              columns={[
                {
                  key: 'name',
                  header: 'Business',
                  render: (p) => (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ padding: 0, textAlign: 'left', fontWeight: 700, color: p.prospect_id === selectedId ? 'var(--brand-600)' : 'var(--text-primary)' }}
                      onClick={() => void loadDetail(p.prospect_id)}
                    >
                      {p.company_name}
                    </button>
                  ),
                },
                { key: 'fit', header: 'Fit', render: (p) => <span className="mono">{p.opportunity_fit_score}</span> },
                { key: 'conf', header: 'Conf', render: (p) => <span className="mono">{p.evidence_confidence_score}</span> },
                { key: 'stage', header: 'Stage', render: (p) => <StatusPill status={p.pipeline_stage} /> },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Selected Prospect Inspector */}
      {loadingDetail && <LoadingState label="Loading prospect intelligence ledger..." />}

      {!loadingDetail && detail && (
        <div className="card">
          <div className="card-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0 }}>{detail.prospect.company_name}</h3>
                <StatusPill status={detail.prospect.pipeline_stage} />
                <span className="badge badge-neutral">
                  {classifyProspectQuadrant(
                    detail.prospect.opportunity_fit_score,
                    detail.prospect.evidence_confidence_score
                  ).label}
                </span>
              </div>
              <div className="text-xs text-muted" style={{ marginTop: 4 }}>
                {detail.prospect.industry} • {detail.prospect.location || 'Unspecified'} • Size:{' '}
                {detail.prospect.size_band} • {detail.prospect.business_type}
                {detail.prospect.website_url && (
                  <>
                    {' '}•{' '}
                    <a href={detail.prospect.website_url} target="_blank" rel="noopener noreferrer">
                      <Globe size={11} style={{ verticalAlign: 'middle' }} /> {detail.prospect.website_url}
                    </a>
                  </>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={scanning || !detail.prospect.website_url}
                onClick={() => void handleScanWebsite()}
              >
                <Sparkles size={14} /> {scanning ? 'Scanning...' : 'Scan 4-Layer Signals'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPrepBriefOpen(true)}
              >
                <ClipboardList size={14} /> Discovery Prep Brief
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={draftingBp}
                onClick={() => void handleGenerateBlueprint()}
              >
                <FilePlus2 size={14} /> {draftingBp ? 'Drafting...' : 'Generate 30/60/90 Blueprint'}
              </button>
              {detail.blueprints.length > 0 && (
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  onClick={() => onNavigate('/admin/blueprints')}
                >
                  Open Blueprints ({detail.blueprints.length})
                </button>
              )}
            </div>
          </div>

          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Scores + Radar */}
            <div className="grid-2" style={{ alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <ScoreBar
                  label="Opportunity Fit Score"
                  score={detail.prospect.opportunity_fit_score}
                  hint={
                    classifyProspectQuadrant(
                      detail.prospect.opportunity_fit_score,
                      detail.prospect.evidence_confidence_score
                    ).actionHint
                  }
                />
                <ScoreBar
                  label="Evidence Confidence Score"
                  score={detail.prospect.evidence_confidence_score}
                  hint="Increases with verified source citations and human validation of assumptions."
                />

                {/* 4-Layer Channel & Signal Badges */}
                <div className="card card-body" style={{ background: 'var(--surface-subtle)' }}>
                  <strong className="text-xs" style={{ textTransform: 'uppercase' }}>
                    Detected Digital &amp; Market Signals
                  </strong>
                  <div className="text-xs text-muted" style={{ margin: '0.35rem 0 0.6rem' }}>
                    {detail.prospect.products_services_detected || 'Run Website Scan to extract positioning & products.'}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {Object.entries(parsedChannels).map(([k, v]) => (
                      <span key={k} className={`badge ${v ? 'badge-verified' : 'badge-neutral'}`}>
                        {k.replace(/^has/, '')}: {v ? 'Yes' : 'No'}
                      </span>
                    ))}
                    {Object.entries(parsedSignals).map(([k, v]) => (
                      <span key={k} className={`badge ${v ? 'badge-observation' : 'badge-neutral'}`}>
                        {k.replace(/^has/, '')}: {String(v)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <PillarRadarChart breakdown={parsedBreakdown} size={290} />
            </div>

            <ScoreExplainabilityWaterfall
              fitScore={detail.prospect.opportunity_fit_score}
              confidenceScore={detail.prospect.evidence_confidence_score}
              breakdown={parsedBreakdown}
            />

            {/* Evidence-Separated Research Findings Ledger */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <strong>Evidence-Separated Findings ({activeFindings.length})</strong>
                  {['ALL', 'VERIFIED', 'OBSERVATION', 'AI_ANALYSIS', 'ASSUMPTION'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`btn btn-sm ${tierFilter === t ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setTierFilter(t)}
                    >
                      {t.replace('_', ' ')}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setFindingOpen(true)}>
                  <Plus size={14} /> Add Finding
                </button>
              </div>

              {activeFindings.length === 0 ? (
                <EmptyState
                  title="No research findings in this filter"
                  description="Run a 4-layer website scan or add an analyst observation/verified source."
                />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {activeFindings.map((f) => (
                    <div key={f.finding_id} className="card card-body" style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: 4 }}>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                          <EvidenceBadge tier={f.evidence_tier} />
                          <span className="badge badge-neutral">{PILLAR_META[f.pillar]?.shortLabel || f.pillar}</span>
                          <StatusPill status={f.validation_status} />
                          <span className="text-xs mono text-muted">Impact {f.impact_weight}/5</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          {f.validation_status !== 'HUMAN_VALIDATED' && (
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              title="Confirm finding without changing evidence tier"
                              onClick={() => void handleValidateFindingOnly(f, 'HUMAN_VALIDATED')}
                            >
                              <CheckCircle2 size={13} /> Validate
                            </button>
                          )}
                          {f.evidence_tier !== 'VERIFIED' && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              title="Promote to VERIFIED by citing source URL"
                              onClick={() => {
                                setPromotingFinding(f);
                                setPromotionSourceUrl(f.source_url || detail?.prospect.website_url || '');
                              }}
                            >
                              Promote to Verified
                            </button>
                          )}
                          {f.validation_status !== 'DISPUTED' && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => void handleValidateFindingOnly(f, 'DISPUTED')}
                            >
                              <XCircle size={13} /> Dispute
                            </button>
                          )}
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{f.title}</div>
                      <p className="text-xs text-muted" style={{ marginBottom: 4 }}>{f.detail}</p>
                      <div className="text-xs text-muted">
                        Source: <code>{f.source_type}</code>
                        {f.source_url && (
                          <>
                            {' '}—{' '}
                            <a href={f.source_url} target="_blank" rel="noopener noreferrer">
                              {f.source_url}
                            </a>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Promotion to Verified Modal */}
      <Modal
        open={Boolean(promotingFinding)}
        onClose={() => setPromotingFinding(null)}
        title="Promote Finding to VERIFIED"
      >
        {promotingFinding && (
          <form onSubmit={handlePromoteToVerifiedSubmit}>
            <p className="text-sm">
              Promoting <strong>{promotingFinding.title}</strong> to <EvidenceBadge tier="VERIFIED" /> requires an exact, public source URL demonstrating the fact.
            </p>
            <div className="form-group">
              <label className="form-label" htmlFor="promo-url">Corroborating Source URL *</label>
              <input
                id="promo-url"
                type="url"
                className="form-input"
                required
                value={promotionSourceUrl}
                onChange={(e) => setPromotionSourceUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPromotingFinding(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm &amp; Promote
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* OSM Free Discovery Modal */}
      <Modal open={osmOpen} onClose={() => setOsmOpen(false)} title="Discover Businesses (Free OpenStreetMap)">
        <form onSubmit={handleOsmDiscover}>
          <p className="text-xs text-muted">
            Queries free OpenStreetMap Nominatim + Overpass directories by industry and location (no
            paid Google Places billing required).
          </p>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="osm-ind">Industry / Niche *</label>
              <input id="osm-ind" className="form-input" required value={osmIndustry} onChange={(e) => setOsmIndustry(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="osm-loc">City &amp; Country *</label>
              <input id="osm-loc" className="form-input" required value={osmLocation} onChange={(e) => setOsmLocation(e.target.value)} placeholder="Austin, USA" />
            </div>
          </div>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label" htmlFor="osm-size">Target Size</label>
              <select id="osm-size" className="form-select" value={osmSize} onChange={(e) => setOsmSize(e.target.value)}>
                <option value="1-10">1–10</option>
                <option value="10-50">10–50</option>
                <option value="50-200">50–200</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="osm-type">Business Type</label>
              <select id="osm-type" className="form-select" value={osmType} onChange={(e) => setOsmType(e.target.value)}>
                <option value="B2B">B2B</option>
                <option value="B2C">B2C</option>
                <option value="B2B_AND_B2C">B2B &amp; B2C</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="osm-lim">Max Results</label>
              <input id="osm-lim" type="number" min={1} max={20} className="form-input" value={osmLimit} onChange={(e) => setOsmLimit(Number(e.target.value))} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setOsmOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={runningOsm}>
              {runningOsm ? 'Searching OSM...' : 'Run Discovery'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Manual Add Prospect Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Prospect Manually">
        <form onSubmit={handleCreateManual}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="add-comp">Company Name *</label>
              <input id="add-comp" className="form-input" required value={newCompany} onChange={(e) => setNewCompany(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="add-web">Website URL</label>
              <input id="add-web" className="form-input" value={newWebsite} onChange={(e) => setNewWebsite(e.target.value)} placeholder="https://example.com" />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="add-ind">Industry</label>
              <input id="add-ind" className="form-input" value={newIndustry} onChange={(e) => setNewIndustry(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="add-loc">Location</label>
              <input id="add-loc" className="form-input" value={newLocation} onChange={(e) => setNewLocation(e.target.value)} />
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="add-size">Size Band</label>
              <input id="add-size" className="form-input" value={newSize} onChange={(e) => setNewSize(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="add-type">Business Type</label>
              <select id="add-type" className="form-select" value={newType} onChange={(e) => setNewType(e.target.value)}>
                <option value="B2B">B2B</option>
                <option value="B2C">B2C</option>
                <option value="B2B_AND_B2C">B2B &amp; B2C</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setAddOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Prospect</button>
          </div>
        </form>
      </Modal>

      {/* CSV Import Modal */}
      <Modal open={csvOpen} onClose={() => setCsvOpen(false)} title="Batch CSV Prospect Import">
        <form onSubmit={handleCsvImport}>
          <p className="text-xs text-muted">
            Paste up to 50 CSV rows using header:{' '}
            <code>company_name,industry,location,size_band,business_type,website_url</code>
          </p>
          <div className="form-group">
            <textarea className="form-textarea mono" style={{ minHeight: 160 }} value={csvText} onChange={(e) => setCsvText(e.target.value)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCsvOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Import Batch</button>
          </div>
        </form>
      </Modal>

      {/* Add Finding Modal */}
      <Modal open={findingOpen} onClose={() => setFindingOpen(false)} title="Log Evidence-Separated Finding">
        <form onSubmit={handleAddFinding}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label" htmlFor="f-tier">Evidence Tier *</label>
              <select id="f-tier" className="form-select" value={fTier} onChange={(e) => setFTier(e.target.value as EvidenceTier)}>
                <option value="VERIFIED">VERIFIED (Requires URL)</option>
                <option value="OBSERVATION">OBSERVATION</option>
                <option value="AI_ANALYSIS">AI_ANALYSIS</option>
                <option value="ASSUMPTION">ASSUMPTION</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="f-pillar">Pillar *</label>
              <select id="f-pillar" className="form-select" value={fPillar} onChange={(e) => setFPillar(e.target.value as OpportunityPillar)}>
                {ALL_PILLARS.map((p) => (
                  <option key={p} value={p}>{PILLAR_META[p].label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="f-wt">Impact (1–5)</label>
              <input id="f-wt" type="number" min={1} max={5} className="form-input" value={fWeight} onChange={(e) => setFWeight(Number(e.target.value))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="f-title">Finding Title *</label>
            <input id="f-title" className="form-input" required value={fTitle} onChange={(e) => setFTitle(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="f-detail">Detail &amp; Evidence *</label>
            <textarea id="f-detail" className="form-textarea" required value={fDetail} onChange={(e) => setFDetail(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="f-url">Source URL {fTier === 'VERIFIED' ? '(Required for VERIFIED)' : '(Optional)'}</label>
            <input id="f-url" className="form-input" required={fTier === 'VERIFIED'} value={fSourceUrl} onChange={(e) => setFSourceUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setFindingOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Finding</button>
          </div>
        </form>
      </Modal>

      {/* Discovery Call Prep Brief Modal */}
      <Modal
        open={prepBriefOpen}
        onClose={() => setPrepBriefOpen(false)}
        size="lg"
        title={`Discovery Call Prep Brief — ${detail?.prospect.company_name || ''}`}
      >
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h4>Verified Facts ({detail.discoveryPrepBrief.verifiedFacts.length})</h4>
              {detail.discoveryPrepBrief.verifiedFacts.length === 0 ? (
                <p className="text-xs text-muted">No verified facts logged yet.</p>
              ) : (
                <ul style={{ paddingLeft: '1.1rem', margin: 0 }}>
                  {detail.discoveryPrepBrief.verifiedFacts.map((v) => (
                    <li key={v.finding_id} className="text-sm">{v.title} — {v.detail}</li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h4>Assumptions to Confirm With Prospect ({detail.discoveryPrepBrief.validationChecklist.length})</h4>
              {detail.discoveryPrepBrief.validationChecklist.length === 0 ? (
                <p className="text-xs text-muted">All findings are currently validated.</p>
              ) : (
                <ul style={{ paddingLeft: '1.1rem', margin: 0 }}>
                  {detail.discoveryPrepBrief.validationChecklist.map((q) => (
                    <li key={q.finding_id} className="text-sm">{q.question}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
