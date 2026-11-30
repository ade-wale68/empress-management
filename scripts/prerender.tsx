import {renderToString} from 'react-dom/server';
import Site from '../app/site';

export function render(section: string) {
  return renderToString(<Site section={section}/>);
}
