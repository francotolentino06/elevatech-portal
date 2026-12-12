import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

declare global {
  interface Window {
    wxOConfiguration?: {
      orchestrationID: string;
      hostURL: string;
      rootElementID: string;
      showLauncher?: boolean;
      chatOptions: {
        agentId: string;
        agentEnvironmentId?: string;
      };
      layout?: {
        form?: 'float' | 'custom';
        showOrchestrateHeader?: boolean;
        customElement?: HTMLElement | null;
      };
      [key: string]: unknown;
    };
    wxoLoader?: {
      init: () => void;
    };
  }
}

@Injectable({ providedIn: 'root' })
export class WatsonChatService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private inicializado = false;

  private readonly config = {
    orchestrationID: '20261206-2358-3098-9088-0046777bd0cd_20261206-2358-3205-00ef-5e01a83a3723',
    hostURL: 'https://ap-south-1.dl.watson-orchestrate.ibm.com',
    rootElementID: 'root',
    agentId: '64059341-a403-4f37-9181-8946319877df'
  };

  initChat(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const contenedor = this.asegurarContenedor();
    contenedor.style.display = 'block';
    this.alternarWidgetsFlotantes(true);

    if (this.inicializado) {
      return;
    }

    window.wxOConfiguration = {
      orchestrationID: this.config.orchestrationID,
      hostURL: this.config.hostURL,
      rootElementID: this.config.rootElementID,
      showLauncher: true,
      chatOptions: {
        agentId: this.config.agentId
      },
      layout: {
        form: 'float',               // 'float' (burbuja flotante) o 'custom' (incrustado en un div)
        showOrchestrateHeader: true  // Cambia a false si deseas ocultar la barra superior del widget
      }
    };

    setTimeout(() => {
      if (this.document.getElementById('wxo-loader-script')) {
        window.wxoLoader?.init();
        return;
      }

      const script = this.document.createElement('script');
      script.id = 'wxo-loader-script';
      script.src = `${this.config.hostURL}/wxochat/wxoLoader.js?embed=true`;
      script.async = true;

      script.addEventListener('load', () => {
        window.wxoLoader?.init();
      });

      script.addEventListener('error', () => {
        this.inicializado = false;
        script.remove();
      });

      this.document.head.appendChild(script);
    }, 0);

    this.inicializado = true;
  }

  hideChat(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const contenedor = this.document.getElementById(this.config.rootElementID);
    if (contenedor) {
      contenedor.style.display = 'none';
    }

    this.alternarWidgetsFlotantes(false);
  }

  private asegurarContenedor(): HTMLElement {
    let contenedor = this.document.getElementById(this.config.rootElementID);
    if (!contenedor) {
      contenedor = this.document.createElement('div');
      contenedor.id = this.config.rootElementID;
      this.document.body.appendChild(contenedor);
    }
    return contenedor;
  }

  private alternarWidgetsFlotantes(visible: boolean): void {
    const nodos = this.document.querySelectorAll<HTMLElement>(
      '[id^="wxo"], [class*="wxo-"], iframe[src*="watson-orchestrate"]'
    );
    nodos.forEach((nodo) => {
      nodo.style.display = visible ? '' : 'none';
    });
  }
}