import { AnimatePresence, motion } from 'motion/react'
import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { formatDuration, isValidTime, sessionDurationMinutes } from '../../domain/session'
import {
  ATTENDANCE_KEYS,
  POLLUTION_SIGNS,
  PRODUCTS,
  SYMPTOMS,
  createEmptyDraft,
  validateSessionDraft,
  type AttendanceKey,
  type SessionDraft,
  type SessionErrors,
  type SessionField,
  type SurfSession,
} from '../../domain/surfSession'
import { useT } from '../../i18n/useT'
import { doux } from '../../styles/motion'
import { Bubbles } from '../../ui/Bubbles'
import { ChipGroup } from '../../ui/Chip'
import { Counter } from '../../ui/Counter'
import { PrimaryButton } from '../../ui/PrimaryButton'
import { Shake } from '../../ui/Shake'
import './SessionForm.css'

export interface SessionFormProps {
  /** Appelée avec la session validée (complète, prête à être stockée). */
  onSubmit: (session: SurfSession) => void
  /** Date du jour `YYYY-MM-DD` (par défaut : date locale du navigateur). */
  today?: string
  /** Fabrique l'identifiant de la session (par défaut : `crypto.randomUUID()`). */
  createId?: () => string
}

const NONE_SYMPTOM = 'aucun'

/** Formulaire de saisie d'une session, pensé pour le pouce en sortant de l'eau. */
export function SessionForm({ onSubmit, today = localToday(), createId = randomId }: SessionFormProps) {
  const { t } = useT()
  const ids = useId()

  const [draft, setDraft] = useState<SessionDraft>(() => createEmptyDraft(today))
  const [errors, setErrors] = useState<SessionErrors>({})
  const [attempt, setAttempt] = useState(0)
  const [saved, setSaved] = useState(false)
  const [burst, setBurst] = useState(0)

  const update = (patch: Partial<SessionDraft>, ...fields: SessionField[]) => {
    setDraft((current) => ({ ...current, ...patch }))
    setSaved(false)
    if (fields.some((field) => field in errors)) {
      setErrors((current) => {
        const next = { ...current }
        for (const field of fields) delete next[field]
        return next
      })
    }
  }

  const setAttendance = (key: AttendanceKey, value: number) => {
    update({ attendance: { ...draft.attendance, [key]: value } }, `attendance.${key}`)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = validateSessionDraft(draft, createId())
    if (!result.ok) {
      setErrors(result.errors)
      setAttempt((n) => n + 1)
      setSaved(false)
      return
    }
    onSubmit(result.value)
    setDraft(createEmptyDraft(today))
    setErrors({})
    setSaved(true)
    setBurst((n) => n + 1)
  }

  const errorId = (field: SessionField) => `${ids}-${field}-error`
  const errorFor = (field: SessionField): ReactNode => {
    const code = errors[field]
    if (!code) return null
    return (
      <p className="session-form__error" id={errorId(field)}>
        {t(`errors.${code}`)}
      </p>
    )
  }
  const inputProps = (field: SessionField) => ({
    'aria-invalid': field in errors,
    'aria-describedby': field in errors ? errorId(field) : undefined,
  })
  const shakeFor = (field: SessionField) => (field in errors ? attempt : 0)

  const hasErrors = Object.keys(errors).length > 0
  const duration =
    isValidTime(draft.startTime) && isValidTime(draft.endTime)
      ? formatDuration(sessionDurationMinutes(draft.startTime, draft.endTime))
      : '--:--'

  return (
    <form className="session-form" noValidate onSubmit={handleSubmit}>
      <section className="session-form__card" aria-labelledby={`${ids}-where`}>
        <h2 id={`${ids}-where`}>{t('sessionForm.sections.where')}</h2>
        <div className="session-form__row">
          <Shake trigger={shakeFor('city')} className="session-form__field">
            <label htmlFor={`${ids}-city`}>{t('sessionForm.fields.city')}</label>
            <input
              id={`${ids}-city`}
              type="text"
              autoComplete="address-level2"
              placeholder={t('sessionForm.fields.cityPlaceholder')}
              value={draft.city}
              onChange={(e) => update({ city: e.target.value }, 'city')}
              {...inputProps('city')}
            />
            {errorFor('city')}
          </Shake>
          <Shake trigger={shakeFor('spot')} className="session-form__field">
            <label htmlFor={`${ids}-spot`}>{t('sessionForm.fields.spot')}</label>
            <input
              id={`${ids}-spot`}
              type="text"
              placeholder={t('sessionForm.fields.spotPlaceholder')}
              value={draft.spot}
              onChange={(e) => update({ spot: e.target.value }, 'spot')}
              {...inputProps('spot')}
            />
            {errorFor('spot')}
          </Shake>
        </div>
        <Shake trigger={shakeFor('date')} className="session-form__field">
          <label htmlFor={`${ids}-date`}>{t('sessionForm.fields.date')}</label>
          <input
            id={`${ids}-date`}
            type="date"
            value={draft.date}
            onChange={(e) => update({ date: e.target.value }, 'date')}
            {...inputProps('date')}
          />
          {errorFor('date')}
        </Shake>
        <div className="session-form__row">
          <Shake trigger={shakeFor('startTime')} className="session-form__field">
            <label htmlFor={`${ids}-start`}>{t('sessionForm.fields.startTime')}</label>
            <input
              id={`${ids}-start`}
              type="time"
              className="session-form__time"
              value={draft.startTime}
              onChange={(e) => update({ startTime: e.target.value }, 'startTime', 'durationMinutes')}
              {...inputProps('startTime')}
            />
            {errorFor('startTime')}
          </Shake>
          <Shake trigger={shakeFor('endTime')} className="session-form__field">
            <label htmlFor={`${ids}-end`}>{t('sessionForm.fields.endTime')}</label>
            <input
              id={`${ids}-end`}
              type="time"
              className="session-form__time"
              value={draft.endTime}
              onChange={(e) => update({ endTime: e.target.value }, 'endTime', 'durationMinutes')}
              {...inputProps('endTime')}
            />
            {errorFor('endTime')}
          </Shake>
        </div>
        <Shake trigger={shakeFor('durationMinutes')} className="session-form__duration">
          <span className="session-form__duration-label">{t('sessionForm.fields.duration')}</span>
          <span className="session-form__duration-value" data-testid="duration">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={duration}
                className="session-form__duration-digits"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={doux}
              >
                {duration}
              </motion.span>
            </AnimatePresence>
          </span>
          {errorFor('durationMinutes')}
        </Shake>
      </section>

      <section className="session-form__card">
        <Shake trigger={shakeFor('products')}>
          <ChipGroup
            legend={t('sessionForm.sections.products')}
            options={PRODUCTS.map((p) => ({ ...p, label: t(`labels.produits.${p.id}`) }))}
            selected={draft.products}
            onChange={(products) => update({ products }, 'products', 'otherProduct')}
          />
          <p className="session-form__hint">{t('sessionForm.hints.products')}</p>
          {errorFor('products')}
        </Shake>
        <AnimatePresence initial={false}>
          {draft.products.includes('autre') && (
            <motion.div
              key="other"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={doux}
            >
              <Shake trigger={shakeFor('otherProduct')} className="session-form__field">
                <label htmlFor={`${ids}-other`}>{t('sessionForm.fields.otherProduct')}</label>
                <input
                  id={`${ids}-other`}
                  type="text"
                  placeholder={t('sessionForm.fields.otherProductPlaceholder')}
                  value={draft.otherProduct ?? ''}
                  onChange={(e) => update({ otherProduct: e.target.value }, 'otherProduct')}
                  {...inputProps('otherProduct')}
                />
                {errorFor('otherProduct')}
              </Shake>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="session-form__card" aria-labelledby={`${ids}-attendance`}>
        <h2 id={`${ids}-attendance`}>{t('sessionForm.sections.attendance')}</h2>
        <p className="session-form__hint">{t('sessionForm.hints.attendance')}</p>
        {ATTENDANCE_KEYS.map(({ id, emoji }) => {
          const label = t(`labels.frequentation.${id}`)
          return (
            <Shake key={id} trigger={shakeFor(`attendance.${id}`)}>
              <Counter
                label={label}
                emoji={emoji}
                value={draft.attendance[id] ?? 0}
                onChange={(value) => setAttendance(id, value)}
                decrementLabel={t('sessionForm.counter.decrement', { label })}
                incrementLabel={t('sessionForm.counter.increment', { label })}
              />
              {errorFor(`attendance.${id}`)}
            </Shake>
          )
        })}
      </section>

      <section className="session-form__card">
        <Shake trigger={shakeFor('pollution')}>
          <ChipGroup
            legend={t('sessionForm.sections.pollution')}
            options={POLLUTION_SIGNS.map((p) => ({ ...p, label: t(`labels.pollution.${p.id}`) }))}
            selected={draft.pollution}
            onChange={(pollution) => update({ pollution }, 'pollution')}
          />
          <p className="session-form__hint">{t('sessionForm.hints.pollution')}</p>
          {errorFor('pollution')}
        </Shake>
      </section>

      <section className="session-form__card">
        <Shake trigger={shakeFor('symptoms')}>
          <ChipGroup
            legend={t('sessionForm.sections.symptoms')}
            options={SYMPTOMS.map((s) => ({ ...s, label: t(`labels.symptomes.${s.id}`) }))}
            selected={draft.symptoms}
            onChange={(next) => update({ symptoms: exclusiveNone(draft.symptoms, next) }, 'symptoms')}
          />
          <p className="session-form__hint">{t('sessionForm.hints.symptoms')}</p>
          {errorFor('symptoms')}
        </Shake>
      </section>

      <div className="session-form__actions">
        <Bubbles burst={burst} />
        {hasErrors && (
          <p className="session-form__error session-form__summary" role="alert">
            {t('sessionForm.invalid')}
          </p>
        )}
        <p className="session-form__status" role="status">
          {saved ? t('sessionForm.success') : ''}
        </p>
        <PrimaryButton type="submit">{t('sessionForm.submit')}</PrimaryButton>
      </div>
    </form>
  )
}

/** « Rien » exclut les autres symptômes : le dernier choix l'emporte. */
function exclusiveNone(previous: readonly string[], next: string[]): string[] {
  const addedNone = next.includes(NONE_SYMPTOM) && !previous.includes(NONE_SYMPTOM)
  if (addedNone) return [NONE_SYMPTOM]
  return next.length > 1 ? next.filter((s) => s !== NONE_SYMPTOM) : next
}

function localToday(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function randomId(): string {
  return crypto.randomUUID()
}
