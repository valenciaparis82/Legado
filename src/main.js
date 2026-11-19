import './style.css'
import ilustracion from '../images/Mapa náutico y galeón al atardecer.png'

document.querySelector('#app').innerHTML = `
  <header class="cabecera">
    <div class="identidad">
      <span class="marca">LEGADO</span>
      <span class="ornamento" aria-hidden="true">⚜</span>
    </div>
    <nav aria-label="Navegación principal">
      <ul class="navegacion">
        <li><span aria-current="page">Inicio</span></li>
        <li><span>Explorar <small>Próximamente</small></span></li>
        <li><span>Mi álbum <small>Próximamente</small></span></li>
      </ul>
    </nav>
  </header>
  <main>
    <section class="panel" aria-labelledby="titulo-portada">
      <!-- La imagen es un recurso independiente: el oscurecimiento lo aporta CSS, no una captura de la interfaz. -->
      <img class="ilustracion" src="${ilustracion}" alt="" />
      <div class="presentacion">
        <p class="intro">Un viaje a través del tiempo</p>
        <h1 id="titulo-portada">La historia merece ser recordada</h1>
        <p class="descripcion">Descubre la historia, conoce a sus protagonistas y comienza tu colección.</p>
        <!-- El prólogo aún no existe: se conserva la apariencia de la acción, pero no se crea un control ficticio. -->
        <div class="accion-futura">
          <span class="accion">Comenzar mi viaje <span class="flecha" aria-hidden="true">→</span></span>
          <span class="estado">Prólogo en preparación</span>
        </div>
      </div>
      <div class="icono-decorativo" aria-hidden="true">i</div>
    </section>
  </main>
`
