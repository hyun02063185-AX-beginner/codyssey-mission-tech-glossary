import { MissionConceptMapEngine } from '../missionConceptMap/MissionConceptMap';
import { data, navigation } from './navigation';
import './conceptMap.css';

export default function B32ConceptMap() {
  return <div className="b32-concept-map"><MissionConceptMapEngine data={data} navigation={navigation} /></div>;
}
