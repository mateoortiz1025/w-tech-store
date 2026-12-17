export interface ColombiaDepartment {
  readonly name: string;
  readonly cities: readonly string[];
}

export const COLOMBIA_DEPARTMENTS: readonly ColombiaDepartment[] = [
  {
    name: 'Antioquia',
    cities: ['Medellín', 'Envigado', 'Itagüí', 'Bello', 'Rionegro', 'Sabaneta'],
  },
  {
    name: 'Atlántico',
    cities: ['Barranquilla', 'Soledad', 'Puerto Colombia', 'Malambo'],
  },
  {
    name: 'Bogotá D.C.',
    cities: ['Bogotá'],
  },
  {
    name: 'Bolívar',
    cities: ['Cartagena', 'Turbaco', 'Magangué'],
  },
  {
    name: 'Boyacá',
    cities: ['Tunja', 'Duitama', 'Sogamoso', 'Chiquinquirá'],
  },
  {
    name: 'Caldas',
    cities: ['Manizales', 'Villamaría', 'La Dorada'],
  },
  {
    name: 'Cauca',
    cities: ['Popayán', 'Santander de Quilichao'],
  },
  {
    name: 'Cesar',
    cities: ['Valledupar', 'Aguachica'],
  },
  {
    name: 'Córdoba',
    cities: ['Montería', 'Cereté', 'Lorica'],
  },
  {
    name: 'Cundinamarca',
    cities: ['Chía', 'Soacha', 'Zipaquirá', 'Cajicá', 'Mosquera', 'Fusagasugá'],
  },
  {
    name: 'Huila',
    cities: ['Neiva', 'Pitalito', 'Garzón'],
  },
  {
    name: 'Magdalena',
    cities: ['Santa Marta', 'Ciénaga'],
  },
  {
    name: 'Meta',
    cities: ['Villavicencio', 'Acacías'],
  },
  {
    name: 'Nariño',
    cities: ['Pasto', 'Ipiales', 'Tumaco'],
  },
  {
    name: 'Norte de Santander',
    cities: ['Cúcuta', 'Ocaña', 'Pamplona'],
  },
  {
    name: 'Quindío',
    cities: ['Armenia', 'Calarcá', 'Montenegro'],
  },
  {
    name: 'Risaralda',
    cities: ['Pereira', 'Dosquebradas', 'Santa Rosa de Cabal'],
  },
  {
    name: 'Santander',
    cities: ['Bucaramanga', 'Floridablanca', 'Girón', 'Piedecuesta', 'Barrancabermeja'],
  },
  {
    name: 'Tolima',
    cities: ['Ibagué', 'Espinal'],
  },
  {
    name: 'Valle del Cauca',
    cities: ['Cali', 'Palmira', 'Yumbo', 'Jamundí', 'Tuluá', 'Buga'],
  },
];
