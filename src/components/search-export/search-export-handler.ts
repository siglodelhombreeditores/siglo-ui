import { ModalProgress } from "../modal/modal-progress";
import { loadingMain } from "../loading/loading-main";
import { ajax } from "../../services/fetch/ajax";
import { modalMessage } from "../modal/use-modal";

interface HandleProgressArgs {
  process: string,
  resolve: (value: string|false) => void,
  reject: (error: any) => void,
  modalProgress: ModalProgress,
  progress?: number,
  retries?: number,
  limit?: number,
  timeout?: number,
  forceReject?: boolean,
}

const modalProgress = new ModalProgress();

export async function searchExportHandler() {
  modalProgress.setCancelled(false);
  loadingMain.show();
  try {
    const processResponse = await ajax.get<{process: string, pid: number}>(getExportUrl());
    const process = processResponse.process;
    if (process) {
      const downloadUrl = await new Promise(
        (resolve: (value: string|false) => void, reject) => handleProgress({
          process,
          resolve,
          reject,
          modalProgress
        })
      );
      if (downloadUrl && !modalProgress.isCancelled()) {
        const blobURL = await ajax.blobURL(downloadUrl);
        downloadByFileSaverAnchor(blobURL, 'catalogo.xlsx');
        URL.revokeObjectURL(blobURL);
        void ajax.delete('/buscar/export-delete/' + processResponse.process);
      } else {
        void ajax.delete('/buscar/export-cancel/' + processResponse.process + processResponse.pid);
      }
      modalProgress.close();
    } else {
      showError('Respuesta sin proceso')
    }
  } catch (error: any) {
    modalProgress.failed();
    showError(error.message || 'Error desconocido');
  }
}

async function handleProgress({
  process,
  resolve,
  reject,
  modalProgress,
  progress = 0,
  retries = 0,
  limit = 10,
  timeout = 500,
  forceReject = false,
}: HandleProgressArgs) {
  try {
    if (modalProgress.isCancelled()) {
      resolve(false);
    } else {
      let redo = true;
      const response = await ajax.get<{ progress: number; }>('/buscar/export-progress/' + process);

      modalProgress.advance(response.progress);

      if (response.progress === progress) {
        if (retries === limit) {
          redo = false;
          // si atascado en 99 un ultimo intento en 5 secs
          if (progress === 99 && !forceReject) {
            setHandleProgressTimeout({
              process, resolve, reject, modalProgress, progress, retries, limit, timeout: 5000, forceReject: true
            })
          } else {
            reject({message: `Progreso atascado en ${response.progress}`});
          }
        } else {
          retries++
        }
      } else if (response.progress < 100) {
        retries = 0;
      } else {
        redo = false;
        resolve('/buscar/export-download/' + process);
      }
      if (redo) {
        setHandleProgressTimeout({
          process, resolve, reject, modalProgress, progress: response.progress, retries, limit, timeout, forceReject
        })
      }
    }
  } catch (e) {
    reject(e)
  }
}

const setHandleProgressTimeout = (args: Required<HandleProgressArgs>) => setTimeout(() => {
  // se puede quedar en 99 mientras finaliza de guardar el excel, damos mas tiempo
  if (args.retries > 0 && args.progress > 90) {
    args.timeout += 250;
  }
  void handleProgress(args);
}, args.timeout);

const getExportUrl = () => {
  const splittedUrl = window.location.href.split('?');
  const searchParams = splittedUrl[1] || '';
  return splittedUrl[0] + (splittedUrl[0].endsWith('/') ? 'export' : '/export') + (searchParams ? `?${searchParams}` : '');
}

const showError = (message: string) =>  modalMessage('danger', message, 'Error')
  ?.useLoadingMain(loadingMain)
  .show();

/**
 * Permite asignarle nombre al archivo descargado https://stackoverflow.com/a/19328891
 */
let fileSaverAnchor: HTMLAnchorElement;
const downloadByFileSaverAnchor = (blobURL: string, filename: string): void => {
  if (fileSaverAnchor === undefined) {
    fileSaverAnchor = document.createElement('a');
    fileSaverAnchor.style.display = 'none';
    document.body.appendChild(fileSaverAnchor);
  }
  fileSaverAnchor.href = blobURL;
  fileSaverAnchor.download = filename;
  fileSaverAnchor.click();
}