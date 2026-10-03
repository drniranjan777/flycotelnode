import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import CardTravelOutlinedIcon from '@mui/icons-material/CardTravelOutlined';
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import LocationCityOutlinedIcon from '@mui/icons-material/LocationCityOutlined';
import LocalAirportOutlinedIcon from '@mui/icons-material/LocalAirportOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import ChecklistOutlinedIcon from '@mui/icons-material/ChecklistOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';

export const NAV_SECTIONS = [
  {
    heading: null,
    items: [{ path: '/dashboard', label: 'Dashboard', icon: DashboardOutlinedIcon }],
  },
  {
    heading: 'Catalog',
    items: [
      { path: '/packages', label: 'Packages', icon: CardTravelOutlinedIcon },
      { path: '/hotels', label: 'Hotels', icon: HotelOutlinedIcon },
      { path: '/cabs', label: 'Cabs', icon: DirectionsCarOutlinedIcon },
    ],
  },
  {
    heading: 'Locations',
    items: [
      { path: '/cities', label: 'Cities', icon: LocationCityOutlinedIcon },
      { path: '/airports', label: 'Airports', icon: LocalAirportOutlinedIcon },
    ],
  },
  {
    heading: 'Setup',
    items: [
      { path: '/categories', label: 'Categories', icon: CategoryOutlinedIcon },
      { path: '/inclusions', label: 'Inclusions', icon: ChecklistOutlinedIcon },
    ],
  },
  {
    heading: 'People',
    items: [{ path: '/users', label: 'Users', icon: PeopleOutlineIcon }],
  },
];

export const NAV_ITEMS = NAV_SECTIONS.flatMap((section) => section.items);
