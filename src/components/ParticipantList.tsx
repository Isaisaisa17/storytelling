import type { Participant } from '../../shared/protocol';
import { dictionaries, interpolate, type Language } from '../../shared/i18n';

interface ParticipantListProps {
  language: Language;
  participants: Participant[];
  selfId: string;
  isViewer: boolean;
  disabled: boolean;
  onRemove: (participant: Participant) => void;
}

export function ParticipantList({
  language,
  participants,
  selfId,
  isViewer,
  disabled,
  onRemove,
}: ParticipantListProps) {
  const t = dictionaries[language];

  return (
    <aside className="participants">
      <div className="participants-heading">
        <h2>{t.team}</h2>
        <span>{participants.length}</span>
      </div>
      <ul>
        {participants.map(participant => (
          <li key={participant.id}>
            <span className="avatar" aria-hidden="true">
              {participant.nickname.slice(0, 1).toUpperCase()}
            </span>
            <div className="participant-name">
              <strong>
                {participant.nickname} {participant.id === selfId && <small>({t.you})</small>}{' '}
                {participant.role === 'viewer' && <small>({t.viewer})</small>}
              </strong>
              <span>{participant.waiting ? t.waiting : !participant.connected ? t.offline : '\u00a0'}</span>
            </div>
            {!isViewer && (
              <button
                className="remove"
                aria-label={interpolate(t.remove, { name: participant.nickname })}
                disabled={disabled}
                onClick={() => onRemove(participant)}
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}
