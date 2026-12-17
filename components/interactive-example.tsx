import { Fragment, type ReactNode } from "react";

type Scene = {
  label: string;
  description: string;
  content: ReactNode;
};

export function Example({ name, title, scenes }: { name: string; title: string; scenes: Scene[] }) {
  return (
    <figure className="deploy-example">
      <figcaption id={name}>{title}</figcaption>
      <div className="scene-picker" role="group" aria-labelledby={name}
        style={{ gridTemplateColumns: `repeat(${scenes.length}, minmax(0, 1fr))` }}>
        {scenes.map(({ label, content, description }, index) => (
          <Fragment key={label}>
            <label>
              <input type="radio" name={name} value={label} defaultChecked={index === 0}
                aria-describedby={`${name}-note-${index}`} />
              {label}
            </label>
            <div className="scene">
              {content}
              <p id={`${name}-note-${index}`}>{description}</p>
            </div>
          </Fragment>
        ))}
      </div>
    </figure>
  );
}
