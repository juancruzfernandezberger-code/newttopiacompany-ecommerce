import { useState } from 'react';
import { FiUser } from 'react-icons/fi';

const SizeGuide = () => {
  const [activeGender, setActiveGender] = useState('hombre');

  const sizeGuides = {
    hombre: [
      { size: 'XS', chest: '81-86 cm', waist: '66-71 cm', hips: '86-91 cm' },
      { size: 'S', chest: '86-91 cm', waist: '71-76 cm', hips: '91-96 cm' },
      { size: 'M', chest: '96-101 cm', waist: '81-86 cm', hips: '101-106 cm' },
      { size: 'L', chest: '106-111 cm', waist: '91-96 cm', hips: '111-116 cm' },
      { size: 'XL', chest: '116-121 cm', waist: '101-106 cm', hips: '121-126 cm' },
      { size: 'XXL', chest: '121-127 cm', waist: '106-112 cm', hips: '126-132 cm' },
    ],
    mujer: [
      { size: 'XS', bust: '76-81 cm', waist: '56-61 cm', hips: '81-86 cm' },
      { size: 'S', bust: '81-86 cm', waist: '61-66 cm', hips: '86-91 cm' },
      { size: 'M', bust: '91-96 cm', waist: '71-76 cm', hips: '96-101 cm' },
      { size: 'L', bust: '101-106 cm', waist: '81-86 cm', hips: '106-111 cm' },
      { size: 'XL', bust: '111-116 cm', waist: '91-96 cm', hips: '116-121 cm' },
      { size: 'XXL', bust: '116-122 cm', waist: '96-102 cm', hips: '121-127 cm' },
    ]
  };

  return (
    <div className="min-h-screen bg-white pt-24 pb-16">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-black rounded-full mb-4">
              <FiUser className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold mb-4">Guía de Talles</h1>
            <p className="text-gray-600 text-lg">
              Encuentra el talle perfecto para ti
            </p>
          </div>

          {/* Gender Selector */}
          <div className="flex justify-center gap-4 mb-12">
            <button
              onClick={() => setActiveGender('hombre')}
              className={`px-8 py-4 rounded-lg font-semibold transition-all transform hover:scale-105 ${
                activeGender === 'hombre'
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-black hover:bg-gray-200'
              }`}
            >
              Hombre
            </button>
            <button
              onClick={() => setActiveGender('mujer')}
              className={`px-8 py-4 rounded-lg font-semibold transition-all transform hover:scale-105 ${
                activeGender === 'mujer'
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-black hover:bg-gray-200'
              }`}
            >
              Mujer
            </button>
          </div>

          {/* Size Table */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-12">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-black text-white">
                  <tr>
                    <th className="py-4 px-6 text-left font-semibold">Talle</th>
                    <th className="py-4 px-6 text-left font-semibold">
                      {activeGender === 'mujer' ? 'Busto' : 'Pecho'}
                    </th>
                    <th className="py-4 px-6 text-left font-semibold">Cintura</th>
                    <th className="py-4 px-6 text-left font-semibold">Cadera</th>
                  </tr>
                </thead>
                <tbody>
                  {sizeGuides[activeGender].map((item, index) => (
                    <tr
                      key={item.size}
                      className={`border-b ${
                        index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                      } hover:bg-gray-100 transition-colors`}
                    >
                      <td className="py-4 px-6 font-bold text-lg">{item.size}</td>
                      <td className="py-4 px-6">{activeGender === 'mujer' ? item.bust : item.chest}</td>
                      <td className="py-4 px-6">{item.waist}</td>
                      <td className="py-4 px-6">{item.hips}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* How to Measure */}
          <div className="bg-gray-50 rounded-2xl p-8 mb-12">
            <h2 className="text-2xl font-bold mb-6">¿Cómo tomar tus medidas?</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center text-xl font-bold mb-3">
                  1
                </div>
                <h3 className="font-semibold mb-2">
                  {activeGender === 'mujer' ? 'Busto' : 'Pecho'}
                </h3>
                <p className="text-sm text-gray-600">
                  Mide alrededor de la parte más ancha del pecho, manteniendo la cinta métrica horizontal.
                </p>
              </div>
              <div>
                <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center text-xl font-bold mb-3">
                  2
                </div>
                <h3 className="font-semibold mb-2">Cintura</h3>
                <p className="text-sm text-gray-600">
                  Mide alrededor de la parte más estrecha de tu cintura natural, generalmente justo encima del ombligo.
                </p>
              </div>
              <div>
                <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center text-xl font-bold mb-3">
                  3
                </div>
                <h3 className="font-semibold mb-2">Cadera</h3>
                <p className="text-sm text-gray-600">
                  Mide alrededor de la parte más ancha de tus caderas, manteniendo la cinta métrica paralela al piso.
                </p>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-black text-white rounded-2xl p-8">
            <h2 className="text-2xl font-bold mb-6">Consejos Útiles</h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-2xl">✓</span>
                <span>Usa una cinta métrica flexible y asegúrate de que esté ajustada pero no apretada.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-2xl">✓</span>
                <span>Toma las medidas sobre ropa interior liviana para mayor precisión.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-2xl">✓</span>
                <span>Si estás entre dos talles, te recomendamos elegir el mayor para mayor comodidad.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-2xl">✓</span>
                <span>Si tienes dudas, no dudes en contactarnos para asesoramiento personalizado.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SizeGuide;