import { forwardRef, useEffect, useRef, useState } from 'react'
import { lookupCep } from '../../services/shipping'
import { maskCep, onlyDigits } from '../../lib/validators'
import { CloseIcon } from '../ui/Icons'
import BracketButton from '../ui/BracketButton'

export const EMPTY_ADDRESS = { label: '', recipient: '', cep: '', street: '', number: '', complement: '', district: '', city: '', state: '', isDefault: false }

/** Formulário de endereço (novo/edição) em <dialog>. CEP completo → ViaCEP preenche o resto. */
const AddressDialog = forwardRef(function AddressDialog({ address, onSave }, ref) {
  const [v, setV] = useState(EMPTY_ADDRESS)
  const [errors, setErrors] = useState({})
  const [cepState, setCepState] = useState('idle')
  const [saving, setSaving] = useState(false)
  const lastCep = useRef('')

  // Reabre com o endereço escolhido (ou vazio)
  useEffect(() => {
    const base = address ? { ...EMPTY_ADDRESS, ...address, cep: maskCep(address.cep) } : EMPTY_ADDRESS
    setV(base)
    setErrors({})
    setCepState('idle')
    lastCep.current = onlyDigits(base.cep)
  }, [address])

  useEffect(() => {
    const cep = onlyDigits(v.cep)
    if (cep.length !== 8 || cep === lastCep.current) return
    lastCep.current = cep
    setCepState('loading')
    lookupCep(cep)
      .then((addr) => {
        setV((p) => ({ ...p, ...Object.fromEntries(Object.entries(addr).filter(([, val]) => val)) }))
        setCepState('idle')
      })
      .catch(() => setCepState('error'))
  }, [v.cep])

  const close = () => ref.current?.close()
  const set = (k, mask) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : mask ? mask(e.target.value) : e.target.value
    setV((p) => ({ ...p, [k]: value }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!v.label.trim()) found.label = 'Dê um nome (ex.: Casa).'
    if (v.recipient.trim().length < 2) found.recipient = 'Informe quem recebe.'
    if (onlyDigits(v.cep).length !== 8) found.cep = 'CEP inválido.'
    for (const k of ['street', 'number', 'district', 'city']) if (!v[k].trim()) found[k] = 'Obrigatório.'
    if (!/^[A-Za-z]{2}$/.test(v.state.trim())) found.state = 'UF'
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return e.currentTarget.querySelector(`[name="${first}"]`)?.focus()
    setSaving(true)
    try {
      await onSave({ ...v, cep: onlyDigits(v.cep), state: v.state.toUpperCase(), label: v.label.trim(), recipient: v.recipient.trim() })
      close()
    } catch {
      setErrors({ form: 'Não foi possível salvar agora.' })
    } finally {
      setSaving(false)
    }
  }

  const input = (name, label, { mask, className = '', optional, ...rest } = {}) => (
    <div className={`field ${className}`}>
      <label htmlFor={`ad-${name}`}>
        {label} {optional && <span className="field__opt">(opcional)</span>}
      </label>
      <input id={`ad-${name}`} name={name} value={v[name]} onChange={set(name, mask)} aria-invalid={errors[name] ? true : undefined} {...rest} />
      {errors[name] && <span className="field__error">{errors[name]}</span>}
    </div>
  )

  return (
    <dialog ref={ref} className="sheet-dialog" aria-labelledby="address-title" onClick={(e) => e.target === e.currentTarget && close()}>
      <form className="sheet-dialog__inner" onSubmit={submit} noValidate>
        <div className="sheet-dialog__head">
          <h2 id="address-title" className="eyebrow">{address?.id ? 'Editar endereço' : 'Novo endereço'}</h2>
          <button type="button" onClick={close} aria-label="Fechar">
            <CloseIcon />
          </button>
        </div>
        <div className="sheet-dialog__grid">
          {input('label', 'Nome do endereço', { placeholder: 'Casa, Trabalho…' })}
          {input('recipient', 'Quem recebe', { autoComplete: 'name' })}
          {input('cep', 'CEP', { mask: maskCep, inputMode: 'numeric', autoComplete: 'postal-code', placeholder: '00000-000' })}
          <p className="checkout__cep" aria-live="polite">
            {cepState === 'loading' && 'Buscando endereço…'}
            {cepState === 'error' && 'CEP não encontrado. Preencha manualmente.'}
          </p>
          {input('street', 'Rua', { autoComplete: 'address-line1', className: 'field--full' })}
          {input('number', 'Número', { inputMode: 'numeric' })}
          {input('complement', 'Complemento', { optional: true, autoComplete: 'address-line2' })}
          {input('district', 'Bairro')}
          {input('city', 'Cidade', { autoComplete: 'address-level2' })}
          {input('state', 'UF', { maxLength: 2, autoComplete: 'address-level1', className: 'field--uf' })}
        </div>
        <label className="check">
          <input type="checkbox" checked={v.isDefault} onChange={set('isDefault')} />
          <span>Usar como endereço principal</span>
        </label>
        {errors.form && <p className="field__error" role="alert">{errors.form}</p>}
        <BracketButton type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar endereço'}</BracketButton>
      </form>
    </dialog>
  )
})

export default AddressDialog
