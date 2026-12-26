
import { ERROR_NOT_FOUND, ERROR_TERMINATED, ERROR_UNKNOWN_MESSAGE_TYPE } from './const.js';

let ffmpeg;

self.onmessage = async ({ data: { id, type, data } }) => {
  const trans = (log) => self.postMessage({ type: 'LOG', data: log });

  try {
    if (type === 'LOAD') {
      ffmpeg = await import(data.coreURL);
      await ffmpeg.default({
        ...data.config,
        printErr: trans,
        print: trans
      });
      self.postMessage({ id, type: 'LOAD', data: true });
    } else if (type === 'EXEC') {
      const ret = ffmpeg.exec(...data.args);
      self.postMessage({ id, type: 'EXEC', data: ret });
    } else if (type === 'FFPROBE') {
      const ret = ffmpeg.ffprobe(...data.args);
      self.postMessage({ id, type: 'FFPROBE', data: ret });
    } else if (type === 'WRITE_FILE') {
      ffmpeg.FS.writeFile(data.path, data.data);
      self.postMessage({ id, type: 'WRITE_FILE', data: true });
    } else if (type === 'READ_FILE') {
      const ret = ffmpeg.FS.readFile(data.path, data.data);
      self.postMessage({ id, type: 'READ_FILE', data: ret }, [ret.buffer]);
    } else if (type === 'DELETE_FILE') {
      ffmpeg.FS.unlink(data.path);
      self.postMessage({ id, type: 'DELETE_FILE', data: true });
    } else if (type === 'RENAME') {
      ffmpeg.FS.rename(data.oldPath, data.newPath);
      self.postMessage({ id, type: 'RENAME', data: true });
    } else if (type === 'CREATE_DIR') {
      ffmpeg.FS.mkdir(data.path);
      self.postMessage({ id, type: 'CREATE_DIR', data: true });
    } else if (type === 'LIST_DIR') {
      const ret = ffmpeg.FS.readdir(data.path);
      self.postMessage({ id, type: 'LIST_DIR', data: ret });
    } else if (type === 'DELETE_DIR') {
      ffmpeg.FS.rmdir(data.path);
      self.postMessage({ id, type: 'DELETE_DIR', data: true });
    } else {
      self.postMessage({
        id,
        type: 'ERROR',
        data: ERROR_UNKNOWN_MESSAGE_TYPE
      });
    }
  } catch (error) {
    self.postMessage({
      id,
      type: 'ERROR',
      data: error.toString()
    });
  }
};
