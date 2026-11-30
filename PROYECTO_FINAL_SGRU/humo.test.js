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
})
