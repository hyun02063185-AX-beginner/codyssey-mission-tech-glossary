import { MissionConceptMapEngine } from '../missionConceptMap/MissionConceptMap';
import { data, navigation } from './navigation';
import './conceptMap.css';

export default function B41ConceptMap() {
  return <div className="b41-concept-map"><MissionConceptMapEngine data={data} navigation={navigation} /></div>;
}
