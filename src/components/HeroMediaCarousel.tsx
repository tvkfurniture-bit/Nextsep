import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Video,
} from 'lucide-react';
import { DEFAULT_HERO_SLIDES, extractYouTubeVideoId } from '../config/constants';
import type { SiteContentItem } from '../types';

interface HeroMediaCarouselProps {
  slides: SiteContentItem[];
  onNavigate: (route: string) => void;
  onActiveSlideChange?: (slide: SiteContentItem) => void;
}

const BuiltInIllustration: React.FC<{ variant: string }> = ({ variant }) => {
  if (variant === 'BUILTIN_BLUEPRINT_HERO') {
    return (
      <svg
        viewBox="0 0 800 450"
        style={{ width: '100%', height: '100%', display: 'block', background: '#0f172a' }}
        role="img"
        aria-label="30/60/90-Day Growth Blueprint Architecture Diagram"
      >
        <defs>
          <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#bg2)" />
        <rect x="48" y="46" width="704" height="358" rx="18" fill="#1e293b" stroke="#334155" />
        <text x="78" y="90" fill="#93c5fd" fontSize="14" fontWeight="700" fontFamily="sans-serif">
          NEXTSTEP 30 / 60 / 90-DAY GROWTH BLUEPRINT
        </text>
        <rect x="78" y="118" width="200" height="240" rx="12" fill="#0f172a" stroke="#2563eb" />
        <text x="98" y="150" fill="#60a5fa" fontSize="15" fontWeight="700" fontFamily="sans-serif">DAYS 1–30</text>
        <text x="98" y="178" fill="#e2e8f0" fontSize="13" fontFamily="sans-serif">Validate Assumptions</text>
        <text x="98" y="206" fill="#94a3b8" fontSize="12" fontFamily="sans-serif">• Digital &amp; Lead Capture Fix</text>
        <text x="98" y="232" fill="#94a3b8" fontSize="12" fontFamily="sans-serif">• KPI Baseline Setup</text>

        <rect x="300" y="118" width="200" height="240" rx="12" fill="#0f172a" stroke="#10b981" />
        <text x="320" y="150" fill="#34d399" fontSize="15" fontWeight="700" fontFamily="sans-serif">DAYS 31–60</text>
        <text x="320" y="178" fill="#e2e8f0" fontSize="13" fontFamily="sans-serif">Systems &amp; Automation</text>
        <text x="320" y="206" fill="#94a3b8" fontSize="12" fontFamily="sans-serif">• B2B Pipeline Automation</text>
        <text x="320" y="232" fill="#94a3b8" fontSize="12" fontFamily="sans-serif">• Retention Workflows</text>

        <rect x="522" y="118" width="200" height="240" rx="12" fill="#0f172a" stroke="#8b5cf6" />
        <text x="542" y="150" fill="#c4b5fd" fontSize="15" fontWeight="700" fontFamily="sans-serif">DAYS 61–90</text>
        <text x="542" y="178" fill="#e2e8f0" fontSize="13" fontFamily="sans-serif">Scale &amp; Governance</text>
        <text x="542" y="206" fill="#94a3b8" fontSize="12" fontFamily="sans-serif">• Revenue Diversification</text>
        <text x="542" y="232" fill="#94a3b8" fontSize="12" fontFamily="sans-serif">• Ongoing Partnership KPIs</text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 450"
      style={{ width: '100%', height: '100%', display: 'block', background: '#0f172a' }}
      role="img"
      aria-label="NextStep Prospect Intelligence & Dual Scoring Dashboard Preview"
    >
      <defs>
        <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#bg1)" />
      <rect x="44" y="40" width="712" height="370" rx="18" fill="#111827" stroke="#334155" />
      <circle cx="76" cy="68" r="6" fill="#ef4444" />
      <circle cx="96" cy="68" r="6" fill="#f59e0b" />
      <circle cx="116" cy="68" r="6" fill="#10b981" />
      <text x="145" y="73" fill="#94a3b8" fontSize="13" fontFamily="monospace">
        PROSPECT INTELLIGENCE // EVIDENCE-SEPARATED LEDGER
      </text>

      <rect x="70" y="102" width="210" height="120" rx="12" fill="#1e293b" stroke="#2563eb" />
      <text x="90" y="132" fill="#93c5fd" fontSize="12" fontWeight="700" fontFamily="sans-serif">OPPORTUNITY FIT</text>
      <text x="90" y="176" fill="#ffffff" fontSize="34" fontWeight="800" fontFamily="monospace">8-Pillar</text>
      <text x="90" y="202" fill="#cbd5e1" fontSize="12" fontFamily="sans-serif">Weighted Fit Model (0–100)</text>

      <rect x="298" y="102" width="210" height="120" rx="12" fill="#1e293b" stroke="#10b981" />
      <text x="318" y="132" fill="#6ee7b7" fontSize="12" fontWeight="700" fontFamily="sans-serif">EVIDENCE CONFIDENCE</text>
      <text x="318" y="176" fill="#ffffff" fontSize="34" fontWeight="800" fontFamily="monospace">Verified</text>
      <text x="318" y="202" fill="#cbd5e1" fontSize="12" fontFamily="sans-serif">Source Ratio &amp; Gaps</text>

      <rect x="526" y="102" width="204" height="120" rx="12" fill="#1e293b" stroke="#8b5cf6" />
      <text x="546" y="132" fill="#ddd6fe" fontSize="12" fontWeight="700" fontFamily="sans-serif">HUMAN-IN-THE-LOOP</text>
      <text x="546" y="176" fill="#ffffff" fontSize="30" fontWeight="800" fontFamily="monospace">Governed</text>
      <text x="546" y="202" fill="#cbd5e1" fontSize="12" fontFamily="sans-serif">Approval Before Pitch</text>

      <rect x="70" y="246" width="660" height="136" rx="12" fill="#0f172a" stroke="#334155" />
      <rect x="92" y="268" width="96" height="24" rx="12" fill="#064e3b" />
      <text x="112" y="284" fill="#6ee7b7" fontSize="11" fontWeight="700" fontFamily="sans-serif">VERIFIED</text>
      <text x="204" y="284" fill="#e2e8f0" fontSize="13" fontFamily="sans-serif">Public URL HTML &amp; Customer Channel Signals Cited</text>

      <rect x="92" y="304" width="96" height="24" rx="12" fill="#3b0764" />
      <text x="106" y="320" fill="#ddd6fe" fontSize="11" fontWeight="700" fontFamily="sans-serif">AI ANALYSIS</text>
      <text x="204" y="320" fill="#e2e8f0" fontSize="13" fontFamily="sans-serif">8-Pillar Opportunity Synthesis &amp; Initiative Mapping</text>

      <rect x="92" y="340" width="96" height="24" rx="12" fill="#78350f" />
      <text x="104" y="356" fill="#fde68a" fontSize="11" fontWeight="700" fontFamily="sans-serif">ASSUMPTION</text>
      <text x="204" y="356" fill="#e2e8f0" fontSize="13" fontFamily="sans-serif">Flagged for Human Validation on Discovery Call</text>
    </svg>
  );
};

export const HeroMediaCarousel: React.FC<HeroMediaCarouselProps> = ({
  slides,
  onNavigate,
  onActiveSlideChange,
}) => {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimeoutRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [playingVideoSlideId, setPlayingVideoSlideId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const goToSlide = useCallback(
    (index: number) => {
      const clamped = ((index % activeSlides.length) + activeSlides.length) % activeSlides.length;
      setActiveIndex(clamped);
      setPlayingVideoSlideId(null);

      if (viewportRef.current) {
        isProgrammaticScrollRef.current = true;
        viewportRef.current.scrollTo({
          left: clamped * viewportRef.current.clientWidth,
          behavior: 'smooth',
        });

        if (scrollTimeoutRef.current) {
          window.clearTimeout(scrollTimeoutRef.current);
        }
        scrollTimeoutRef.current = window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 450);
      }

      if (onActiveSlideChange && activeSlides[clamped]) {
        onActiveSlideChange(activeSlides[clamped]);
      }
    },
    [activeSlides, onActiveSlideChange]
  );

  const handleScroll = () => {
    if (isProgrammaticScrollRef.current || !viewportRef.current) return;
    const width = viewportRef.current.clientWidth || 1;
    const idx = Math.round(viewportRef.current.scrollLeft / width);
    if (idx !== activeIndex && idx >= 0 && idx < activeSlides.length) {
      setActiveIndex(idx);
      setPlayingVideoSlideId(null);
      if (onActiveSlideChange && activeSlides[idx]) {
        onActiveSlideChange(activeSlides[idx]);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!autoPlay || playingVideoSlideId || activeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      goToSlide(activeIndex + 1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [autoPlay, playingVideoSlideId, activeIndex, activeSlides.length, goToSlide]);

  const currentSlide = activeSlides[activeIndex] || activeSlides[0];

  return (
    <div className="hero-carousel-card" aria-roledescription="carousel" aria-label="NextStep Featured Media">
      <div
        ref={viewportRef}
        className="hero-slides-viewport"
        onScroll={handleScroll}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') goToSlide(activeIndex + 1);
          if (e.key === 'ArrowLeft') goToSlide(activeIndex - 1);
        }}
      >
        {activeSlides.map((slide) => {
          const ytId = slide.media_type === 'YOUTUBE' ? extractYouTubeVideoId(slide.media_url) : null;
          const isPlayingVideo = playingVideoSlideId === slide.content_id;
          const isBuiltIn = slide.media_url.startsWith('BUILTIN_');
          const imgFailed = Boolean(failedImages[slide.content_id]);

          return (
            <div key={slide.content_id} className="hero-slide-item">
              <div className="hero-media-frame">
                {ytId ? (
                  isPlayingVideo ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`}
                      title={slide.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                      <img
                        src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`}
                        alt={slide.title}
                        loading="lazy"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPlayingVideoSlideId(slide.content_id);
                          setAutoPlay(false);
                        }}
                        aria-label={`Play video: ${slide.title}`}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          background: 'rgba(15, 23, 42, 0.42)',
                          border: 0,
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.6rem',
                          color: '#ffffff',
                        }}
                      >
                        <span
                          style={{
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            background: 'rgba(37, 99, 235, 0.94)',
                            display: 'grid',
                            placeItems: 'center',
                            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                          }}
                        >
                          <Play size={28} fill="#ffffff" />
                        </span>
                        <span
                          className="badge"
                          style={{ background: 'rgba(15, 23, 42, 0.85)', color: '#fff' }}
                        >
                          <Video size={13} /> Watch Video Briefing
                        </span>
                      </button>
                    </div>
                  )
                ) : isBuiltIn || imgFailed || !slide.media_url ? (
                  <BuiltInIllustration variant={slide.media_url} />
                ) : (
                  <img
                    src={slide.media_url}
                    alt={slide.title}
                    loading="lazy"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [slide.content_id]: true }))
                    }
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Slide Caption & Contextual CTA */}
      <div className="hero-slide-caption">
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: 2 }}>
            {currentSlide.title}
          </div>
          <div className="text-xs text-muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {currentSlide.subtitle_or_answer}
          </div>
        </div>
        {currentSlide.cta_label && currentSlide.cta_route && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate(currentSlide.cta_route)}
          >
            {currentSlide.cta_label} <ArrowRight size={14} />
          </button>
        )}
      </div>

      {/* Scroll / Slide Controls */}
      <div className="hero-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <button
            type="button"
            className="icon-btn"
            aria-label="Previous slide"
            onClick={() => goToSlide(activeIndex - 1)}
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Next slide"
            onClick={() => goToSlide(activeIndex + 1)}
          >
            <ChevronRight size={17} />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={autoPlay ? 'Pause auto-scroll' : 'Resume auto-scroll'}
            title={autoPlay ? 'Pause auto-scroll' : 'Resume auto-scroll'}
            onClick={() => setAutoPlay((p) => !p)}
          >
            {autoPlay ? <Pause size={15} /> : <Play size={15} />}
          </button>
        </div>

        <div className="hero-dots" role="tablist" aria-label="Hero slide selectors">
          {activeSlides.map((s, idx) => (
            <button
              key={s.content_id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Slide ${idx + 1}: ${s.title}`}
              className={`hero-dot ${idx === activeIndex ? 'active' : ''}`}
              onClick={() => goToSlide(idx)}
            />
          ))}
        </div>

        <span className="text-xs mono text-muted">
          {activeIndex + 1} / {activeSlides.length}
        </span>
      </div>
    </div>
  );
};
