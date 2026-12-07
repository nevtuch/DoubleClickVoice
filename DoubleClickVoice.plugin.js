/**
 * @name DoubleClickVoice
 * @author nevtuch
 * @authorLink https://taplink.cc/nevtuch
 * @description Requires a double-click to join a voice channel.
 * @version 3.0.0
 * @source https://github.com/nevtuch/DoubleClickVoice
 * @updateUrl https://raw.githubusercontent.com/nevtuch/DoubleClickVoice/main/DoubleClickVoice.plugin.js
 */

module.exports = class DoubleClickVoice {
    constructor() {
        this.timers = {};
        this.unpatch = null;
        this.debug = false;
    }

    start() {
        const channelActions = BdApi.Webpack.getModule(
            BdApi.Webpack.Filters.byKeys("selectVoiceChannel", "selectChannel", "disconnect")
        );

        if (!channelActions) {
            BdApi.UI.showToast("DoubleClickVoice: could not find channel actions module.", { type: "error" });
            return;
        }

        if (this.debug) console.log("[DCV] module found:", channelActions);

        this.unpatch = BdApi.Patcher.instead(
            "DoubleClickVoice",
            channelActions,
            "selectVoiceChannel",
            (thisObject, args, originalFunction) => {
                const channelId = args[0];
                const userId = args[1];

                if (this.debug) {
                    console.log("[DCV] selectVoiceChannel called:", { channelId, userId, argsLength: args.length });
                }

                const isMovingAnotherUser = typeof userId === "string" && userId.length > 0;
                if (isMovingAnotherUser || !channelId) {
                    return originalFunction.call(thisObject, ...args);
                }

                const channel = BdApi.Webpack.getStore("ChannelStore")?.getChannel(channelId);
                if (!channel || ![2, 13].includes(channel.type)) {
                    if (this.debug) console.log("[DCV] not a voice channel, type:", channel?.type);
                    return originalFunction.call(thisObject, ...args);
                }

                const current = BdApi.Webpack.getStore("SelectedChannelStore")?.getVoiceChannelId?.();
                if (current === channelId) {
                    if (this.debug) console.log("[DCV] already in this channel, passing through");
                    return originalFunction.call(thisObject, ...args);
                }

                const key = `channel_${channelId}`;
                const data = (this.timers[key] ??= { timeout: null, count: 0 });
                if (data.timeout) clearTimeout(data.timeout);
                data.count++;

                if (this.debug) console.log("[DCV] click count:", data.count);

                if (data.count >= 2) {
                    if (this.debug) console.log("[DCV] second click - allowing");
                    delete this.timers[key];
                    return originalFunction.call(thisObject, ...args);
                }

                if (this.debug) console.log("[DCV] first click - blocking");
                data.timeout = setTimeout(() => {
                    delete this.timers[key];
                    if (this.debug) console.log("[DCV] timer expired");
                }, 500);

                return;
            }
        );
    }

    stop() {
        if (this.unpatch) {
            this.unpatch();
            this.unpatch = null;
        }
        Object.values(this.timers).forEach(t => clearTimeout(t.timeout));
        this.timers = {};
    }
};