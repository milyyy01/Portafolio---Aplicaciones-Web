import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
const vistas = import.meta.glob('./src/views/*/*.vue', { eager: true })

describe('humo: cada pantalla monta sin errores', () => {
  for (const [ruta, mod] of Object.entries(vistas)) {
    it(ruta, () => {
      const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const w = mount(mod.default)
      expect(w.html().length).toBeGreaterThan(100)
      expect(aviso).not.toHaveBeenCalled()
      expect(error).not.toHaveBeenCalled()
    })
  }
  it('Incidencia: valida, guarda y lista', async () => {
    sessionStorage.setItem('sgruSesion', JSON.stringify({ rol: 'residente', correo: 'residente@uleam.edu.ec' }))
    const w = mount(vistas['./src/views/residente/Incidencia.vue'].default)
    await w.find('form').trigger('submit')
    expect(w.text()).toContain('Selecciona el tipo de incidencia.')
    await w.find('#tipo').setValue('Fontanería'); await w.find('#habitacion').setValue('205')
    await w.find('#descripcion').setValue('La llave gotea mucho'); await w.find('#urgencia').setValue('Alta')
    await w.find('form').trigger('submit')
    expect(w.findAll('.incidencia-item').length).toBe(1)
    await w.find('.incidencia-botones button').trigger('click')
    expect(w.findAll('.incidencia-item').length).toBe(0)
  })
  it('SolicitudCupo: no pasa del paso 1 con datos vacíos', async () => {
    const w = mount(vistas['./src/views/residente/SolicitudCupo.vue'].default)
    await w.find('#botonSiguiente').trigger('click')
    expect(w.text()).toContain('La cédula debe tener 10 dígitos.')
    expect(w.find('#textoPaso').text()).toContain('Paso 1 de 4')
  })
  it('ListaSolicitudes: filtra por estado', async () => {
    const w = mount(vistas['./src/views/administrador/ListaSolicitudes.vue'].default)
    await w.find('#filtroEstado').setValue('Aprobada')
    expect(w.findAll('tbody tr').length).toBe(1)
  })
  it('Crear cuenta: guarda el usuario y el administrador lo ve', async () => {
    localStorage.clear(); sessionStorage.clear()
    const w = mount(vistas['./src/views/residente/Login.vue'].default)
    await w.find('#enlaceModo').trigger('click')
    await w.find('#nombre').setValue('Laura Pérez')
    await w.find('#correo').setValue('laura@gmail.com')
    await w.find('#contrasena').setValue('clave123'); await w.find('#confirmar').setValue('clave123')
    await w.find('form').trigger('submit')
    expect(w.text()).toContain('Usa tu correo institucional')
    expect(localStorage.getItem('sgruUsuariosDemo')).toBeNull()
    await w.find('#correo').setValue('laura@uleam.edu.ec')
    await w.find('#contrasena').setValue('clave123'); await w.find('#confirmar').setValue('clave123')
    await w.find('form').trigger('submit')
    const guardados = JSON.parse(localStorage.getItem('sgruUsuariosDemo'))
    expect(guardados.some(u => u.correo === 'laura@uleam.edu.ec' && u.rol === 'residente')).toBe(true)
    sessionStorage.setItem('sgruSesion', JSON.stringify({ rol: 'administrador', correo: 'admin@uleam.edu.ec' }))
    const a = mount(vistas['./src/views/administrador/Usuarios.vue'].default)
    expect(a.text()).toContain('laura@uleam.edu.ec')
    expect(a.text()).not.toContain('clave123')
  })
})
