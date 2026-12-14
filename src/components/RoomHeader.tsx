import { dictionaries, type Language } from '../../shared/i18n';

interface RoomHeaderProps {
  language: Language;
  roomName: string;
  isViewer: boolean;
  ready: boolean;
  disabled: boolean;
  copied: boolean;
  onCopyInvite: () => void;
  onLeave: () => void;
}

export function RoomHeader({
  language,
  roomName,
  isViewer,
  ready,
  disabled,
  copied,
  onCopyInvite,
  onLeave,
}: RoomHeaderProps) {
  const t = dictionaries[language];

  return (
    <section className="room-header">
      <div>
        <p className="eyebrow">{t.room}</p>
        <h1 className="room-name">{roomName}</h1>
      </div>
      <div className="room-tools">
        {!isViewer && (
          <button className="secondary" disabled={!ready} onClick={onCopyInvite}>
            {copied ? t.copied : t.copy}
          </button>
        )}
        <button className="text-button" disabled={disabled} onClick={onLeave}>
          {t.leave}
        </button>
      </div>
    </section>
  );
}
