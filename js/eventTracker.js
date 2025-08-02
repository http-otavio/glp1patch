if ("undefined" == typeof window.eventTracker) {
    let eventTracker = {
        apiHost: "",
        siteId:"",
        sakDepth: "",
        initialize: function() {
            let scriptUrl = document.currentScript.src;
            let scriptUrlNew = new URL(scriptUrl);
            let params = new URLSearchParams(scriptUrlNew.search);
            let type = params.get('type') || false;
            this.sakDepth = this.getCookie('sakDepth') || 0
            this.siteId = params.get('siteId') || "";
            if(!this.siteId){
                return 
            }
            if(type == 'live'){
                this.apiHost = "https://tracking.myshopage.com/api/tracking"
            }else if(type=='test'){
                this.apiHost = "https://capi.webtoolurl.com/tracker"
            }else{
                return false;
            }
        },
        trackEvent: function(eventName, eventData={}) {
            if(!this.siteId || !this.apiHost){
                return
            }
            if(!eventName){
                return
            }
            var event = {
                trace_id: this.siteId,
                uuid: this.getCookie('sakUUID'),
                browse_url: window.location.href,
                event_type: eventName,
                timestamp: new Date().getTime()
            };
            let params = { ...event, ...eventData };
            this.sakDepth++;
            this.setCookie('sakDepth',this.sakDepth,1)
            if(eventName == "page_view" || eventName == "leave_page" || eventName == "refresh_page"){
                let timeobj = {
                    browse_duration: '',
                    browse_depth: this.sakDepth
                }
                params = { ...params, ...timeobj}
            }
            this.sendToServer(params);
        },
        sendToServer: function(event) {
            try {
                if(event.event_type == "refresh_page"){
                    navigator.sendBeacon(this.apiHost+"/str",JSON.stringify(event))
                }else{
                    fetch(this.apiHost, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(event)
                    }).then(response => {
                        if (!response.ok) {
                            throw new Error('eventTracker Network response was not ok');
                        }
                        return response.json();
                    }).then(data => {
                        // console.log('eventTracker Event data successfully sent to server: ', data);
                    }).catch(error => {
                        console.error('eventTracker Error sending event data to server: ', error);
                    });
                }
            } catch (error) {
                console.error('eventTracker fetch error',error)
            }
        },
        setCookie: function(name, value, days) {
            var expires = "";
            if (days) {
                var date = new Date();
                date.setTime(date.getTime() + (days*24*60*60*1000));
                expires = "; expires=" + date.toUTCString();
            }
            document.cookie = name + "=" + (value || "")  + expires + "; path=/";
        },
        getCookie: function(name) {
            var nameEQ = name + "=";
            var ca = document.cookie.split(';');
            for(var i=0; i<ca.length; i++) {
                var c = ca[i];
                while (c.charAt(0) === ' ') c = c.substring(1, c.length);
                if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
            }
            return null;
        },
    };
    eventTracker.initialize();
    window.addEventListener("beforeunload",(event)=>{
        eventTracker.trackEvent('refresh_page')
    })
    window.eventTracker = eventTracker;
}