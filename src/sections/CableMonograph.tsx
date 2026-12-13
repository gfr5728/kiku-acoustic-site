import { useState } from 'react';
import { CABLE_GALLERY, SITE_COPY } from '../content/catalog';

// All coordinates are fractions of the untouched source. Align the centre of the
// bundle at x = 50% on each plate without cropping the original annotations.
const height = .545;
const axis = .302;

export function CableMonograph() {
  const [exhibit, setExhibit] = useState(0);
  const [layer, setLayer] = useState(0);
  const cable = CABLE_GALLERY[exhibit];
  const selected = cable.callouts[layer];

  return <section id="cables" className="folio" aria-labelledby="cable-title">
    <div className="folio-heading">
      <h2 id="cable-title">{SITE_COPY.secondaryBrand}</h2>
      <div className="choices exhibits" role="group" aria-label="线材图版">
        {CABLE_GALLERY.map(({ id, name }, index) =>
          <button key={id} aria-pressed={index === exhibit} onClick={() => {
            setExhibit(index);
            setLayer(0);
          }}>{name}</button>)}
      </div>
    </div>
    <div className="peels" style={{ aspectRatio: `1 / ${height}` }}>
      {CABLE_GALLERY.map(({ id, image, alt, width, height: h, axisY, callouts }, index) => {
        const marker = callouts[layer];
        return <div key={id} className="peel" data-plate={id} aria-hidden={index !== exhibit}
          style={{ paddingTop: (axis - axisY * h / width) * 100 + '%' }}>
          <div className="peel-art">
            <img src={image} alt={alt} width={width} height={h} />
            <i className="leader" aria-hidden="true"
              style={{ transform: `translate(${marker.x * 100}%, ${marker.y * 100}%)` }} />
          </div>
        </div>;
      })}
    </div>
    <div className="cable-notes">
      <div className="choices" role="group" aria-label={cable.name + ' 结构层'}>
        {cable.callouts.map(({ layer: name }, i) =>
          <button key={i} aria-pressed={i === layer} onClick={() => setLayer(i)}>{name}</button>)}
      </div>
      <p aria-live="polite" aria-atomic="true">{selected.detail}</p>
    </div>
  </section>;
}
