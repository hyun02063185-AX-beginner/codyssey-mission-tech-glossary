// Standard development and the public build use the approved edition.
export const b32Review = import.meta.env.MODE === 'b32-review';
export const b32Integrated = import.meta.env.MODE === 'b32-v04';
export const b32V05 = import.meta.env.MODE === 'b32-v05';
export const b32V06 = import.meta.env.MODE === 'b32-v06';
export const b32V07 = import.meta.env.MODE === 'b32-v07';
export const b32V08 = import.meta.env.MODE === 'production' || import.meta.env.MODE === 'development' || import.meta.env.MODE === 'b32-v08';
export const b32IntegratedReview = b32Integrated || b32V05 || b32V06 || b32V07 || b32V08;
export const labPath = '/missions/main-M06/lab';
