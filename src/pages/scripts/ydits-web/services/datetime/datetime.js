/*!
 *
 * YDITS for Web
 *
 * Copyright (C) 2022-2026 よね/Yone
 * Licensed under the Apache License 2.0.
 *
 * https://github.com/YDITS/YDITS-Web
 *
 */

import { Service } from "../../../packages/app-creator/src/service.js";
import { YditsWeb } from "../../ydits-web.js";

/**
 * 現在時刻を管理する。
 */
export class Datetime extends Service {
    static ntpEndpointUrl = new URL("https://time.yoneyo.com/");

    /**
     * @type {string | null}
     */
    #lastFetchErrorMessage = null;

    /**
     * @param {YditsWeb} app
     */
    constructor(app) {
        super(app, {
            name: "datetime",
            description: "現在時刻を管理するサービス。",
            version: "0.0.0",
            author: "よね/Yone",
            copyright: "Copyright © よね/Yone"
        });

        this.app = app;

        this._utc = new Date();
    }

    /**
     * アプリケーションインスタンス
     * @type {YditsWeb}
     * @override
     */
    app;

    get utc() {
        if (!this._utc) {
            return new Date();
        }

        return this._utc;
    }

    get fullYear() { return this.utc.getFullYear(); }
    get month() { return this.utc.getMonth() + 1; }
    get date() { return this.utc.getDate(); }
    get hours() { return this.utc.getHours(); }
    get minutes() { return this.utc.getMinutes(); }
    get seconds() { return this.utc.getSeconds(); }

    /**
     * 現在時刻を更新する。
     */
    update() {
        try {
            if (navigator.onLine) {
                this.fetchUtc();
            } else {
                this._utc = new Date();
            }
        } catch (error) {
            this.app.services.debugLogs.add(
                "error",
                `[${this.name}]`,
                `Failed to update datetime: ${error.stack}`,
            );
        }
    }

    /**
     * サーバーヘッダーから現在時刻を取得する。
     */
    fetchUtc() {
        fetch(Datetime.ntpEndpointUrl, {
            method: "HEAD",
            cache: "no-store",
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const date = response.headers.get("Date");
                const parsed = date ? new Date(date) : null;

                if (!parsed || Number.isNaN(parsed.getTime())) {
                    throw new Error("The Date response header is missing or not exposed via CORS");
                }

                this.#lastFetchErrorMessage = null;
                this._utc = parsed;
            })
            .catch((error) => {
                const message = `Failed to fetch time: ${error}`;

                if (message !== this.#lastFetchErrorMessage) {
                    this.#lastFetchErrorMessage = message;

                    this.app.services.debugLogs.add(
                        "error",
                        `[${this.name}]`,
                        `Failed to fetch time: ${error}`,
                    );
                }

                this._utc = new Date();
            });
    }
}
