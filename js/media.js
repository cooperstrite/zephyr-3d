// Real photos and clips, all freely licensed on Wikimedia Commons.
const W = 'https://commons.wikimedia.org/wiki/File:', A = 'Interior_walk_through_of_Amtrak_train_California_Zephyr.webm', B = 'Tour_of_Amtrak_superliner_sleeper_car_California_Zephyr.webm';
const va = (v, a) => ({ v: `media/${v}.mp4`, a, by: 'John Edwards', lic: 'CC BY 3.0 (trimmed)', u: W + A }), vb = (v, a) => ({ v: `media/${v}.mp4`, a, by: 'jasperedwards81', lic: 'CC BY 3.0 (trimmed)', u: W + B });
export const MEDIA = {
  diner: va('diner', 'Dining car on the California Zephyr, 2015'), lounge: va('lounge', 'Sightseer Lounge on the California Zephyr, 2015'), cafe: va('cafe', 'Café level of the lounge car, 2015'), 'bedroom-hall': va('bedroom-hall', 'Sleeping-car corridor, 2015'),
  lower: vb('lower', 'Lower level of a Zephyr sleeper, 2015'), room: vb('room', 'Inside a Zephyr sleeping-car room, 2015'),
  roomette: { p: 'media/roomette.jpg', a: 'Roomette on the California Zephyr at night, 2022', by: 'Sarah Stierch (Missvain)', lic: 'CC BY 4.0', u: W + 'Roomette_on_California_Zephyr_-_June_2022_-_Sarah_Stierch_01.jpg' },
  'coach-upper': { p: 'media/coach-upper.jpg', a: 'Refreshed Superliner coach, upper level', by: 'Traininteriorguy', lic: 'CC BY 4.0', u: W + 'Superliner_upper_coach.jpg' },
  'coach-lower': { p: 'media/coach-lower.jpg', a: 'Refreshed Superliner coach, lower level', by: 'Traininteriorguy', lic: 'CC BY 4.0', u: W + 'Superliner_lower_coach.jpg' },
  'lounge-tables': { p: 'media/lounge-tables.jpg', a: 'Lounge tables on the California Zephyr, 2022', by: '4300streetcar', lic: 'CC BY 4.0', u: W + 'Amtrak_Superliner_I_lounge_on_California_Zephyr_Aug_2022.jpg' },
  exterior: { p: 'media/exterior.jpg', a: 'California Zephyr at Glenwood Springs, 2022', by: '4300streetcar', lic: 'CC BY 4.0', u: W + 'Amtrak_California_Zephyr_at_Glenwood_Springs_Aug_2022.jpg' },
};
