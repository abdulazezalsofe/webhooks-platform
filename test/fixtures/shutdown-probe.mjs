import { writeSync } from 'node:fs';
import { Server } from 'node:http';
import process from 'node:process';

// Observe the real HTTP server closing in the child process.
const close = Server.prototype.close;
Server.prototype.close = function (...args) {
  const callback = args.at(-1);
  if (typeof callback === 'function') {
    args[args.length - 1] = function (...callbackArgs) {
      writeSync(1, 'HTTP_SERVER_CLOSED\n');
      return Reflect.apply(callback, this, callbackArgs);
    };
  }
  return Reflect.apply(close, this, args);
};

// Windows cannot deliver a catchable SIGTERM to a child via child.kill().
process.on('message', (message) => {
  if (message === 'shutdown') process.emit('SIGTERM');
});
