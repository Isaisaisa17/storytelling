import { CARDS, type Card, type Snapshot } from '../../shared/protocol';
import { dictionaries, formatMean, interpolate, type Language } from '../../shared/i18n';

interface VotingPanelProps {
  language: Language;
  state: Snapshot;
  disabled: boolean;
  onVote: (card: Card) => void;
  onReveal: () => void;
  onNewRound: () => void;
}

export function VotingPanel({
  language,
  state,
  disabled,
  onVote,
  onReveal,
  onNewRound,
}: VotingPanelProps) {
  const t = dictionaries[language];
  const self = state.participants.find(participant => participant.id === state.selfId);
  const isViewer = self?.role === 'viewer';
  const result = state.result;

  return (
    <section className={`voting-panel ${state.revealed && result ? `result-${result.kind}` : ''}`}>
      {isViewer && <p className="eyebrow">{t.viewer}</p>}
      {state.revealed ? (
        <>
          {self?.waiting && (
            <div className="waiting-message"><strong>{t.waitingTitle}</strong></div>
          )}
          <h2 className="result-heading">
            <span className="result-symbol" aria-hidden="true">
              {result?.kind === 'discussion' ? '↔' : '✓'}
            </span>
            {result?.kind === 'discussion' ? t.discussion : t.agreement}
          </h2>
          {result?.kind === 'discussion' ? (
            <ul className="discussion-votes">
              {result.votes.map(vote => (
                <li key={vote.nickname}>
                  <span>{vote.nickname}</span>
                  <strong>{vote.vote}</strong>
                </li>
              ))}
            </ul>
          ) : result?.votes.length ? (
            <>
              <div className="mean" role="group" aria-label={t.mean}>
                <strong>{formatMean(result.mean, language)}</strong>
              </div>
              <div className="anonymous-votes" role="group" aria-label={t.anonymous}>
                {result.votes.map((vote, index) => <span key={index}>{vote}</span>)}
              </div>
            </>
          ) : <p>{t.noVotes}</p>}
        </>
      ) : (
        <>
          {isViewer ? (
            <>
              <h2>{t.viewerWaitingTitle}</h2>
              <p className="muted">{t.viewerWaitingText}</p>
            </>
          ) : (
            <>
              <h2>{t.choose}</h2>
              <div className="cards" role="group" aria-label={t.choose}>
                {CARDS.map(card => (
                  <button
                    key={card}
                    className={`vote-card ${state.ownVote === card ? 'selected' : ''}`}
                    aria-pressed={state.ownVote === card}
                    aria-label={interpolate(t.cardLabel, { vote: card })}
                    disabled={disabled || self?.waiting}
                    onClick={() => onVote(card)}
                  >
                    <span>{card}</span>
                  </button>
                ))}
              </div>
              <p className="sr-only" aria-live="polite">
                {state.ownVote !== null ? interpolate(t.selected, { vote: state.ownVote }) : '\u00a0'}
              </p>
            </>
          )}
          <div className="round-status" role="status">
            <span className="status-symbol" aria-hidden="true">{state.missing ? '◷' : '✓'}</span>
            <div>
              <strong>
                {state.missing
                  ? interpolate(state.missing === 1 ? t.missingOne : t.missing, { count: state.missing })
                  : t.allReady}
              </strong>
            </div>
          </div>
        </>
      )}

      {(!state.revealed || !isViewer) && (
        <div className="round-actions">
          {!state.revealed && (
            <button
              className="primary"
              disabled={disabled || state.missing !== 0 || self?.waiting}
              onClick={onReveal}
            >
              {t.reveal}<span aria-hidden="true">↗</span>
            </button>
          )}
          {!isViewer && (
            <button
              className={state.revealed ? 'primary' : 'secondary'}
              disabled={disabled}
              onClick={onNewRound}
            >
              {t.newRound}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
