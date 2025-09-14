import 'dotenv/config';
import express from 'express';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import cors from 'cors';
import crypto from 'crypto';

const PORT = Number(process.env.PORT || 5050);
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.get('/', (_req, res) => res.send('Laftel Party Sync Server OK'));
app.get('/health', (_req, res) => res.json({ ok: true, ts: Date.now() }));

const server = http.createServer(app);
const io = new IOServer(server, { cors: { origin: CORS_ORIGIN } });

interface SyncState {
  currentTime: number;
  paused: boolean;
  rate?: number;
}

interface Room {
  hostId: string;
  members: Set<string>;
}

const rooms = new Map<string, Room>();
const newRoomId = () => crypto.randomBytes(3).toString('hex'); // 6 chars

io.on('connection', (socket) => {
  // 실시간 통신 테스트: 핑/퐁
  socket.on('debug:ping', (payload: any, cb?: (resp: any) => void) => {
    cb?.({ ok: true, now: Date.now(), echo: payload });
  });

  socket.emit('debug:welcome', { msg: 'connected to sync server', at: Date.now() });
  
  // 방 생성
  socket.on('room:create', (cb: (res: any) => void) => {
    const roomId = newRoomId();
    rooms.set(roomId, { hostId: socket.id, members: new Set([socket.id]) });
    socket.join(roomId);
    cb?.({ ok: true, roomId, isHost: true });
  });

  // 방 입장
  socket.on('room:join', ({ roomId }: { roomId: string }, cb: (res: any) => void) => {
    const r = rooms.get(roomId);
    if (!r) return cb?.({ ok: false, error: 'NO_ROOM' });
    r.members.add(socket.id);
    socket.join(roomId);
    cb?.({ ok: true, isHost: r.hostId === socket.id });
  });

  // 호스트 → 모두 : 동기화 하트비트
  socket.on('sync:update', ({ roomId, state, sentAt }: { roomId: string; state: SyncState; sentAt: number }) => {
    const r = rooms.get(roomId);
    if (!r || r.hostId !== socket.id) return;
    socket.to(roomId).emit('sync:update', { state, sentAt });
  });

  // 참가자 → 호스트 : 제어 명령 (seek/play/pause 등)
  socket.on('sync:cmd', ({ roomId, cmd, arg, eventId }: { roomId: string; cmd: string; arg?: number; eventId: string }) => {
    const r = rooms.get(roomId);
    if (!r) return;
    io.to(r.hostId).emit('sync:cmd', { cmd, arg, eventId, from: socket.id });
  });

  // 채팅 브로드캐스트
  socket.on('chat:msg', ({ roomId, nick, text }: { roomId: string; nick: string; text: string }) => {
    io.to(roomId).emit('chat:msg', { nick, text, at: Date.now() });
  });

  // 연결 종료 처리
  socket.on('disconnect', () => {
    for (const [roomId, r] of rooms) {
      if (!r.members.delete(socket.id)) continue;
      if (r.hostId === socket.id) {
        const iter = r.members.values();
        const next = iter.next().value as string | undefined;
        if (next) {
          r.hostId = next;
          io.to(roomId).emit('host:changed', { hostId: next });
        } else {
          rooms.delete(roomId);
        }
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`Sync server running on http://localhost:${PORT}`);
});
