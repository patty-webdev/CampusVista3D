import layout from './campus-layout.json'
import { resolve } from './layout'

const landmarks = {
  louise: {
    name: 'St. Louise de Marillac Building', mapLabel: 'St. Louise de Marillac',
    type: 'Academic building', floors: 5, accent: '#a52b30',
    description: 'The three connected wings wrap around the main paved courtyard.',
    notes: 'Glazed wings flank the patterned glass facade, with a covered entrance and stage below.',
  },
  chapel: {
    name: 'Sacred Heart Chapel', mapLabel: 'Sacred Heart Chapel',
    type: 'Chapel', floors: 1, accent: '#694b37',
    description: 'The chapel stands beside the main courtyard, with its entrance toward Merchan Street.',
    notes: 'Layered terracotta gables shelter curved entry steps and flanking ramps.',
  },
  catherine: {
    name: 'St. Catherine Labouré Building', mapLabel: 'St. Catherine Labouré',
    type: 'Academic building', floors: 3, accent: '#9b3d2b',
    description: 'Three levels of open corridors face the lawn.',
    notes: 'Turquoise classroom doors, green metal roofing and a red entry platform identify the building.',
  },
  rear: {
    name: 'Saint Vincent De Paul Bldg.', mapLabel: 'Saint Vincent De Paul',
    type: 'Campus building',
    description: 'The three-level building stands between St. Louise and the river-side grounds.',
    notes: 'The entrance has recessed window bays, an open corridor, and an exterior staircase.',
  },
}

export const buildings = layout.buildings.filter(({ id }) => landmarks[id]).map(item => ({
  ...resolve(item), ...landmarks[item.id],
}))

const unidentifiedStructure = {
  name: 'Unidentified structure',
  type: 'Reference massing',
  description: 'This structure is visible in the satellite reference.',
  notes: 'The roof outline is traced from the image. Height and exterior materials are estimated.',
}

export const context = layout.buildings.filter(({ id }) => !landmarks[id]).map(item => ({
  ...resolve(item),
  ...unidentifiedStructure,
}))

export const campusStructures = [...buildings, ...context]
export const overview = { position: [0, 119, 78], target: [0, 1, 1] }

