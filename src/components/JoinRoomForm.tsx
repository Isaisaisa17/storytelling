import { dictionaries, type Language } from '../../shared/i18n';

interface JoinRoomFormProps {
  language: Language;
  nickname: string;
  room: string;
  joinAsViewer: boolean;
  ready: boolean;
  disabled: boolean;
  onNicknameChange: (nickname: string) => void;
  onRoomChange: (room: string) => void;
  onViewerChange: (joinAsViewer: boolean) => void;
  onJoin: () => void;
  onCreate: () => void;
}

export function JoinRoomForm({
  language,
  nickname,
  room,
  joinAsViewer,
  ready,
  disabled,
  onNicknameChange,
  onRoomChange,
  onViewerChange,
  onJoin,
  onCreate,
}: JoinRoomFormProps) {
  const t = dictionaries[language];

  return (
    <form
      noValidate
      className="join-panel"
      onSubmit={event => {
        event.preventDefault();
        onJoin();
      }}
    >
      <label htmlFor="nickname">{t.nickname}</label>
      <input
        id="nickname"
        autoComplete="nickname"
        maxLength={32}
        required
        value={nickname}
        onChange={event => onNicknameChange(event.target.value)}
        placeholder={t.nicknamePlaceholder}
        disabled={!ready}
      />
      <label htmlFor="room">{t.roomName}</label>
      <input
        id="room"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        required
        maxLength={100}
        value={room}
        onChange={event => onRoomChange(event.target.value)}
        placeholder={t.roomPlaceholder}
        disabled={!ready}
      />
      <label className="viewer-option" htmlFor="join-as-viewer">
        <input
          id="join-as-viewer"
          type="checkbox"
          checked={joinAsViewer}
          disabled={disabled}
          aria-describedby="viewer-hint"
          onChange={event => onViewerChange(event.target.checked)}
        />
        <span>{t.joinAsViewer}</span>
      </label>
      <p id="viewer-hint" className="muted">{t.viewerHint}</p>
      <button
        className="primary"
        type="button"
        disabled={disabled || !nickname.trim() || joinAsViewer}
        onClick={onCreate}
      >
        {t.create}<span aria-hidden="true">↗</span>
      </button>
      <button className="secondary" disabled={disabled || !nickname.trim() || !room.trim()}>
        {t.join}<span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
