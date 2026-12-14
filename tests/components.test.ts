import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JoinRoomForm } from '../src/components/JoinRoomForm.js';
import { RoomHeader } from '../src/components/RoomHeader.js';
import { VotingPanel } from '../src/components/VotingPanel.js';
import { ParticipantList } from '../src/components/ParticipantList.js';
import type { Snapshot } from '../shared/protocol.js';

const viewerState: Snapshot = {
  room: 'happy-otter-maple',
  roundId: 'test-round',
  selfId: 'observer',
  participants: [
    { id: 'alex', nickname: 'Alex', role: 'participant', connected: true, waiting: false },
    { id: 'observer', nickname: 'Observer', role: 'viewer', connected: true, waiting: false },
  ],
  missing: 1,
  ownVote: null,
  revealed: false,
  result: null,
};

test('join form renders the controlled viewer choice and blocks room creation', () => {
  const html = renderToStaticMarkup(createElement(JoinRoomForm, {
    language: 'en',
    nickname: 'Observer',
    room: 'happy-otter-maple',
    joinAsViewer: true,
    ready: true,
    disabled: false,
    onNicknameChange: () => {},
    onRoomChange: () => {},
    onViewerChange: () => {},
    onJoin: () => {},
    onCreate: () => {},
  }));

  assert.match(html, /class="join-panel"/);
  assert.match(html, /id="join-as-viewer"[^>]*checked=""/);
  assert.match(html, /<button[^>]*type="button"[^>]*disabled=""/);
  assert.match(html, /Join as viewer/);
  assert.match(html, /value="Observer"/);
});

test('room header shows the room and leave action but hides invite controls for viewers', () => {
  const html = renderToStaticMarkup(createElement(RoomHeader, {
    language: 'de',
    roomName: 'happy-otter-maple',
    isViewer: true,
    ready: true,
    disabled: false,
    copied: false,
    onCopyInvite: () => {},
    onLeave: () => {},
  }));

  assert.match(html, /class="room-header"/);
  assert.match(html, /happy-otter-maple/);
  assert.match(html, /Raum verlassen/);
  assert.doesNotMatch(html, /Einladungslink kopieren/);
});

test('voting panel keeps viewer reveal disabled until all required votes are in', () => {
  const props = {
    language: 'en' as const,
    state: viewerState,
    disabled: false,
    onVote: () => {},
    onReveal: () => {},
    onNewRound: () => {},
  };
  const waiting = renderToStaticMarkup(createElement(VotingPanel, props));

  assert.match(waiting, /Waiting for results/);
  assert.match(waiting, /<button[^>]*disabled=""[^>]*>Reveal cards/);
  assert.doesNotMatch(waiting, /class="cards"|New round/);

  const ready = renderToStaticMarkup(createElement(VotingPanel, {
    ...props,
    state: { ...viewerState, missing: 0 },
  }));

  assert.match(ready, /Reveal cards/);
  assert.doesNotMatch(ready, /disabled=""/);
});

test('participant list labels viewers and only offers removal to regular participants', () => {
  const props = {
    language: 'en' as const,
    participants: viewerState.participants,
    selfId: viewerState.selfId,
    isViewer: true,
    disabled: false,
    onRemove: () => {},
  };
  const viewerHtml = renderToStaticMarkup(createElement(ParticipantList, props));

  assert.match(viewerHtml, /<aside class="participants"/);
  assert.match(viewerHtml, /Observer/);
  assert.match(viewerHtml, /\(Viewer\)/);
  assert.doesNotMatch(viewerHtml, /class="remove"/);

  const participantHtml = renderToStaticMarkup(createElement(ParticipantList, {
    ...props,
    selfId: 'alex',
    isViewer: false,
  }));

  assert.match(participantHtml, /aria-label="Remove Observer"/);
});
