import { Link } from 'react-router-dom'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Información */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">E-Commerce</h3>
            <p className="text-sm">
              Tu tienda en línea de confianza con los mejores productos y precios.
            </p>
          </div>

          {/* Enlaces */}
          <div>
            <h4 className="text-white font-semibold mb-4">Compra</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/products" className="hover:text-white transition">
                  Productos
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition">
                  Carrito
                </Link>
              </li>
            </ul>
          </div>

          {/* Cuenta */}
          <div>
            <h4 className="text-white font-semibold mb-4">Cuenta</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  Mi Perfil
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Iniciar Sesión
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-white transition">
                  Términos y Condiciones
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Política de Privacidad
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Línea divisoria */}
        <div className="border-t border-gray-800 pt-8">
          <p className="text-center text-sm">
            © {currentYear} E-Commerce. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
