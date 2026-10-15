import { useState } from 'react'

function AccountSettingsModal({ isOpen, formData, setFormData, onSubmit, onChangePassword, onClose, error }) {
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '', confirm: '' })
  const [passwordMessage, setPasswordMessage] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  if (!isOpen) return null

  const handlePasswordChange = async (event) => {
    event.preventDefault()

    if (passwordForm.next.length < 8) {
      setPasswordMessage('New password must be at least 8 characters.')
      return
    }

    if (passwordForm.next !== passwordForm.confirm) {
      setPasswordMessage('New passwords do not match.')
      return
    }

    setIsChangingPassword(true)
    setPasswordMessage('')
    try {
      await onChangePassword({
        currentPassword: passwordForm.current,
        newPassword: passwordForm.next,
      })
      setPasswordForm({ current: '', next: '', confirm: '' })
      setPasswordMessage('Password changed successfully.')
    } catch (changeError) {
      setPasswordMessage(changeError instanceof Error ? changeError.message : 'The password could not be changed.')
    } finally {
      setIsChangingPassword(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4" role="dialog" aria-modal="true" aria-labelledby="account-settings-title">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] border border-white/10 bg-zinc-950/95 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-[0.25em] text-amber-500">Shop owner</p>
            <h3 id="account-settings-title" className="text-xl font-semibold text-white">Account settings</h3>
          </div>
          <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg text-slate-200" onClick={onClose} aria-label="Close account settings">
            ×
          </button>
        </div>

        {error && <p role="alert" className="mb-4 rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-300">{error}</p>}

        <form className="grid gap-3" onSubmit={onSubmit}>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Shop name</span>
            <input
              type="text"
              className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-3 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
              value={formData.shopName}
              onChange={(event) => setFormData({ ...formData, shopName: event.target.value })}
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Shop address</span>
            <input
              type="text"
              className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-3 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
              value={formData.address}
              onChange={(event) => setFormData({ ...formData, address: event.target.value })}
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Shop description</span>
            <textarea
              className="min-h-[100px] rounded-2xl border border-white/10 bg-[#262729] px-3 py-3 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
              value={formData.description}
              onChange={(event) => setFormData({ ...formData, description: event.target.value })}
              placeholder="Tell clients what makes your shop special"
            />
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" className="rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/20" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-300">
              Save changes
            </button>
          </div>
        </form>

        <form className="mt-6 grid gap-3 border-t border-white/10 pt-5" onSubmit={handlePasswordChange}>
          <div>
            <h4 className="text-lg font-semibold text-white">Change password</h4>
            <p className="text-sm text-slate-400">Use at least 8 characters for your new password.</p>
          </div>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Current password</span>
            <input
              type="password"
              autoComplete="current-password"
              className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-3 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
              value={passwordForm.current}
              onChange={(event) => setPasswordForm({ ...passwordForm, current: event.target.value })}
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>New password</span>
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-3 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
              value={passwordForm.next}
              onChange={(event) => setPasswordForm({ ...passwordForm, next: event.target.value })}
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm text-slate-300">
            <span>Confirm new password</span>
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              className="rounded-2xl border border-white/10 bg-[#262729] px-3 py-3 text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
              value={passwordForm.confirm}
              onChange={(event) => setPasswordForm({ ...passwordForm, confirm: event.target.value })}
              required
            />
          </label>
          {passwordMessage && (
            <p role="status" className={`text-sm ${passwordMessage.includes('successfully') ? 'text-emerald-400' : 'text-rose-400'}`}>
              {passwordMessage}
            </p>
          )}
          <div className="flex justify-end">
            <button type="submit" disabled={isChangingPassword} className="rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
              {isChangingPassword ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AccountSettingsModal
