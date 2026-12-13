import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { WORK as ordered } from '../data/work';
import { caseBodies } from '../data/caseBodies';
import SpatialFrame from './SpatialFrame';
import StageAct from './StageAct';
import { stageFor } from '../data/stages';
import ProductPrototype from '../product/Prototype';
import TLink from './TLink';
import OnThisPage from './OnThisPage';

/* One case study: what it is and Tanishq's part in it first, then the full write-up. */
const ProjectDetails = () => {
  const { id } = useParams();
  const bodyRef = useRef(null);
  const index = ordered.findIndex((item) => item.id === Number.parseInt(id, 10));
  const project = ordered[index];
  const content = project ? caseBodies[project.id] : undefined;
  /* A stable object, so a re-render (such as a #section link) never rewrites the write-up's DOM. */
  const html = useMemo(() => ({ __html: content }), [content]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.title = project ? `${project.title} · Tanishq Aryan` : 'Case study · Tanishq Aryan';
  }, [id, project]);

  if (!project) {
    return (
      <main className="case page-x min-h-[70vh]">
        <h1 className="case-title">Case study not found</h1>
        <p className="lead mt-6">The link may be out of date.</p>
        <TLink to="/#work" className="btn mt-10">Back to case studies</TLink>
      </main>
    );
  }

  const { meta } = project;
  const prev = ordered[(index - 1 + ordered.length) % ordered.length];
  const next = ordered[(index + 1) % ordered.length];

  return (
    <main className="case">
      <article>
        <header className="page-x">
          <div className={project.hero ? 'case-head' : undefined}>
          <div>
          <TLink to="/#work" className="link small muted back-link">All case studies</TLink>
          <h1 className="case-title mt-8" style={{ viewTransitionName: 'case-title' }}>{project.title}</h1>
          <p className="lead mt-6 max-w-[44ch]">{project.description}</p>
          {project.contribution && <p className="case-mine"><span>My part</span> {project.contribution}</p>}
          {meta.product && (
            <p className="case-links">
              <TLink to={`/demo/${meta.product}`} className="link">Open the prototype full screen</TLink>
              {meta.figma && <a className="link" href={meta.figma} target="_blank" rel="noopener noreferrer">Figma file</a>}
            </p>
          )}
          </div>
          {project.hero && (
            <figure className="case-hero">
              <img src={project.hero.src} alt={project.hero.alt} width={project.hero.width} height={project.hero.height} fetchPriority="high" decoding="async" />
            </figure>
          )}
          </div>
          <dl className="case-facts">
            <div><dt>Kind of work</dt><dd>{meta.kind}</dd></div>
            <div><dt>Format</dt><dd>{meta.format}</dd></div>
            {meta.role && <div><dt>My role</dt><dd>{meta.role}</dd></div>}
            <div className="sm:col-span-2"><dt>Outcome</dt><dd>{project.impact}</dd></div>
          </dl>
        </header>

        <StageAct id={project.id} station={meta.station} short={meta.short} />
        {meta.product ? <ProductPrototype product={meta.product} /> : !stageFor(project.id) && <SpatialFrame station={meta.station} className="case-world" />}

        <div className="page-x">
          {content ? (
            <div className="case-read">
              <div ref={bodyRef} className="case-body project-content" dangerouslySetInnerHTML={html} />
              <OnThisPage bodyRef={bodyRef} page={project.id} />
            </div>
          ) : (
            <p className="case-body lead">The full write-up is on its way.</p>
          )}

          <nav aria-label="Other case studies" className="case-next">
            {[{ p: prev, label: 'Previous case study' }, { p: next, label: 'Next case study' }].map(({ p, label }) => (
              <TLink key={label} to={`/project/${p.id}`}>
                <span className="small muted block">{label}</span>
                <span className="case-next-title">{p.title}</span>
              </TLink>
            ))}
          </nav>
        </div>
      </article>
    </main>
  );
};

export default ProjectDetails;
