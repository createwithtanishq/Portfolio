import React, { useLayoutEffect } from 'react';
import { useParams } from 'react-router-dom';
import ProductPrototype from '../product/Prototype';
import { WORK } from '../data/work';
import TLink from './TLink';

/* A product prototype on its own page, wide enough for the desktop views. */
const Demo = () => {
  const { product } = useParams();
  const work = WORK.find((w) => w.meta.product === product);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.title = work ? `${work.meta.short} prototype · Tanishq Aryan` : 'Prototype · Tanishq Aryan';
  }, [work]);

  if (!work) {
    return (
      <main className="case page-x min-h-[70vh]">
        <h1 className="case-title">Prototype not found</h1>
        <TLink to="/#work" className="btn mt-10">Back to case studies</TLink>
      </main>
    );
  }
  return (
    <main className="demo">
      <div className="page-x demo-head">
        <h1 className="demo-title">{work.meta.short}</h1>
        <TLink to={`/project/${work.id}`} className="link small back-link">Read the case study</TLink>
      </div>
      <ProductPrototype product={product} full />
    </main>
  );
};

export default Demo;
