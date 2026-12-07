/**
 * /conta/enderecos — lista, cadastro/edição (CEP → ViaCEP) e endereço principal.
 * 🔌 Supabase: tabela `addresses` (RLS por auth.uid()). O principal é sugerido no checkout.
 */
import { useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { listAddresses, removeAddress, saveAddress, setDefaultAddress } from '../../services/account'
import { maskCep } from '../../lib/validators'
import AccountLayout, { LoadState, useAccountData } from '../../components/account/AccountLayout'
import AddressDialog from '../../components/account/AddressDialog'
import BracketButton from '../../components/ui/BracketButton'

export default function AddressesPage() {
  const { session } = useAuth()
  const addresses = useAccountData(listAddresses)
  const dialogRef = useRef(null)
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(null)

  const openForm = (address = null) => {
    setEditing(address ? { ...address } : null)
    dialogRef.current?.showModal()
  }

  const act = async (id, fn) => {
    setBusy(id)
    try {
      addresses.setData(await fn())
    } finally {
      setBusy(null)
    }
  }

  return (
    <AccountLayout title="Endereços">
      <div className="account__toolbar">
        <BracketButton size="sm" onClick={() => openForm()}>Adicionar endereço</BracketButton>
      </div>
      <LoadState status={addresses.status} empty={addresses.data?.length === 0 && <p className="account__note">Nenhum endereço salvo ainda.</p>}>
        <ul className="address-grid">
          {addresses.data?.map((a) => (
            <li key={a.id} className={`address-card ${a.isDefault ? 'is-default' : ''}`} aria-busy={busy === a.id}>
              <div className="address-card__head">
                <h2 className="address-card__label">{a.label}</h2>
                {a.isDefault && <span className="badge badge--ok">Principal</span>}
              </div>
              <address className="address-card__body">
                {a.recipient}
                <br />
                {a.street}, {a.number}{a.complement ? ` — ${a.complement}` : ''}
                <br />
                {a.district} · {a.city}/{a.state}
                <br />
                CEP {maskCep(a.cep)}
              </address>
              <div className="address-card__actions">
                <button type="button" onClick={() => openForm(a)}>Editar</button>
                {!a.isDefault && (
                  <button type="button" onClick={() => act(a.id, () => setDefaultAddress(session, a.id))}>Tornar principal</button>
                )}
                <button
                  type="button"
                  onClick={() => window.confirm(`Remover o endereço "${a.label}"?`) && act(a.id, () => removeAddress(session, a.id))}
                >
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      </LoadState>
      <AddressDialog ref={dialogRef} address={editing} onSave={async (a) => addresses.setData(await saveAddress(session, a))} />
    </AccountLayout>
  )
}
