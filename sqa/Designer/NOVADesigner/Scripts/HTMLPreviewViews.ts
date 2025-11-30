/**
  The HTMLPreview displays different content depending on the View classes defined here.
  There are several classes, all inheriting from BaseView.
    * Original - the content from EmailMessage.BodyAsHtml
    * Source of Original - Shows the HTML itself from the Original. It will have a pretty printer.
    * Plain text - the content from EmailMessage.BodyAsPlainText
    * Litmus - Interacts with Litmus to shape the original into an email client specific presentation, formed into an image.

  Each View has these capabilities:
    * Show a label identifying what it displays. This is usually a <div> with a specific class and the label as the inner content.
    * Show a thumbnail or mini representation. Optional. Used by Litmus which has image thumbnails
    * Renders HTML that will be displayed in the email preview.
    * Wires up a click event on itself that makes it the current preview.
    * As a list of views can appear but one is selected, it handles visual selection/unselection through style sheets. 
 */

namespace HTMLPreview
{
	/**
	 * Style sheet class name used to indicate the view is selected.
	 */
	export const ViewSelectedCss = 'selected';

	/**
	 * Style sheet class on the container of all views.
	 */
	export const ViewsContainerCss = 'views';

	const litmusKey = 'LitmusEmailClientsInUse';

	// holds the active bearer token. If present, it will be used instead of login.
	const cookieKeyLitmusOAuthBearerToken = 'LitmusOAuthBearerToken';

	const viewIDOriginal = 'original';
	const viewIDPlainText = 'plaintext';
	const viewIDSource = 'source';
	const viewIDAddLitmusView = 'addlitmusclient';
	const viewIDLoginLitmusView = 'litmuslogin';

	/**
	 * Hosts and manages the View objects for the HTML Preview
	 */
	export class ViewsManager
	{
		/**
		This HTML for this Views manager.
		*/
		private _container: JQuery;

		private _emailMessage: Modules.Service.EmailMessage;
		private _currentEmailGuid: string;

		private _views: Array<BaseView> = [];

		/**
		Determines if Add and Remove view commands will save their data.
		*/
		public SavesChanges = false;

		public Destroy()
		{
			let llv = <LitmusLoginView>this.FindView(viewIDLoginLitmusView);
			if (llv)
				llv.EndLoginWithError();	// stops logging in
		}

		public Attach(emailMessage: Modules.Service.EmailMessage)
		{
			this._emailMessage = emailMessage;
			_.each(this._views, (v) => v.Attach(emailMessage));
			if (emailMessage.Errors && emailMessage.Errors.length)
				this._views[0].Select();

			let toStartLoading: ThumbnailView = null;
			let started = false;
			_.each(this._views, (v) => 
				{
					if (v instanceof ThumbnailView)
					{
						if (v.IsSelected())
						{
							v.StartLoading();
							started = true;
						}
						else
						{
							if (!toStartLoading)
								toStartLoading = v;
							v.WaitToLoad();
						}
					}
				});
			if (!started && toStartLoading)
				toStartLoading.StartLoading();

			let selectedView = this.SelectedView();
			if (!selectedView)
				selectedView = this._views[0];
			(<BasePreviewableView>selectedView).ShowInPreview();

			this.StartLitmusGeneration();
		}

		public AddDefaultViews(): void
		{
			this.AddView(new OriginalView());
			this.AddView(new PlainTextView());
			this.AddView(new JQuerySourceView());
/* WITHOUT THIS, ALL Litmus Views ARE NOT ACTIVE
// AT THIS TIME, LITMUSTLOGINVIEW IS INCOMPLETE AND CODE RELATED TO THE OAUTH LIFECYCLE HAS NOT BEEN TESTED
*/			this.AddView(new LitmusLoginView());

		}

		public AddView(view: BaseView): void
		{
			this._views.push(view);
			if (this._container)
				this._container.append(view.RenderView());
			if (this._emailMessage)
			{
				view.Attach(this._emailMessage);
				if (this._container && (view instanceof ThumbnailView))
				{
					if (this._currentEmailGuid && (view instanceof LitmusView))
						(<LitmusView>view).SetEmailGuid(this._currentEmailGuid);
					view.LoadNow();
				}
			}
		}

		public FindView(id: string): BaseView
		{
			for (let i = 0; i < this._views.length; i++)
				if (this._views[i].ID() == id)
					return this._views[i];

			return null;
		}

		public SelectedView(): BaseView
		{
			for (let i = 0; i < this._views.length; i++)
				if (this._views[i].IsSelected())
					return this._views[i];

			return null;
		}

		public RemoveView(id: string): BaseView
		{
			for (let i = 0; i < this._views.length; i++)
			{
				let view = this._views[i];
				if (view.ID() == id)
				{
					$(view.GetThisViewSelector()).remove();
					this._views.splice(i, 1);
					return view;
				}
			}
			return null;
		}

		/**
		 * Creates the container of this view, and populates it with any view already registered.
		 */
		public Render(): JQuery
		{
			let self = this;
			let container = this._container = $('<div>').addClass(ViewsContainerCss);
			for (let i = 0; i < this._views.length; i++)
				container.append(this._views[i].RenderView());
			Delay(()=> {
				self._views[0].Select();
				(<BasePreviewableView>self._views[0]).ShowInPreview();

				let llv = this.FindView(viewIDLoginLitmusView);
				if (llv && !(<LitmusLoginView>llv).IsVisible())
					self.AddLitmusViews();

			});

			container.on(
				'removeName', 
				function(evt: JQueryEventObject, name: string)
				{
					let names = self.LitmusNamesInUse();
					let pos = names.indexOf(name);
					if (pos > -1)
					{
						names.splice(pos, 1);
						self.SaveLitmusNamesInUse(names);
						self.RemoveView(name);
					// allows addlitmusclient to reseed its names list
						self.RemoveView(viewIDAddLitmusView);
						self.AddFinalLitmusView();
					}
				})
			.on('addName', 
				function(evt: JQueryEventObject, name: string)
				{
					let names = self.LitmusNamesInUse();
					names.push(name);
					self.SaveLitmusNamesInUse(names);
				// by deleting the existing addlitmusclient and creating it again, we ensure that it updates with the latest list of names.
					self.RemoveView(viewIDAddLitmusView);
					self.AddView(new LitmusView(name, (s)=> self.DelayedLoadThumbnails(s)));
					self.AddFinalLitmusView();
				})
			.on('addLitmusViews',
				function(evt)
				{
					self.AddLitmusViews();
					self.StartLitmusGeneration();
				})
			.on('showSelected',
				function(evt)
				{
					let selectedView = self.SelectedView();
					if (!selectedView)
						selectedView = self._views[0];
					(<BasePreviewableView>selectedView).ShowInPreview();
				})
			.on('unselect',
				function(evt, id)
				{
					let llv = <LitmusLoginView>self.FindView(viewIDLoginLitmusView);
					if (llv)
						llv.EndLoginWithError();	// stops logging in

					let vw = self.SelectedView();
					if (vw)
						vw.Unselect();
				})

			// Litmus is no longer authenticated. Hide the LitmusViews and show LoginLitmusViews.
			.on('removeLitmusViews',
				function(evt)
				{
					self.RemoveLitmusViews();
				});

			return container;
		}

		public DelayedLoadThumbnails(success: boolean): void
		{
			_.each(this._views, (v) => 
				{
					if (v instanceof ThumbnailView)
					{
						if (!v.IsSelected())
							v.LoadNow();
					}
				});
		}

		private _savedNamesInUse: Array<string> = null;
		
		/**
		 * Names the user has selected from the Litmus API's naming of email clients.
		 * https://instant-api.litmus.com/v1/clients
		 */
		public LitmusNamesInUse(): Array<string>
		{
			if (this._savedNamesInUse)
				return this._savedNamesInUse;
			let names: Array<string> = null;
			let namesInJson = Stash.local.getItem(litmusKey);
			if (namesInJson)
			{
				names = JSON.parse(namesInJson);
			}
			else
			{
				names = ['OL2016', 'ANDROID6', 'OFFICE365'];	//!!! TEMPORARY LIST. NEED TO SELECT AN INITIAL LIST
				Stash.local.setItem(litmusKey, JSON.stringify(names));
			}
			this._savedNamesInUse = names;
			return names;
		}

		public SaveLitmusNamesInUse(names: Array<string>): void
		{
			if (this.SavesChanges)
				Stash.local.setItem(litmusKey, JSON.stringify(names));
			this._savedNamesInUse = names;
		}

		/**
		 * Generates an array of Litmus client email names that is all except those
			already in use.
		 * @param callback
		 */
		public LitmusNamesNotUsed(callback: (s: Array<string>)=> void) : void
		{
			let self = this;
			$.ajax(
					{
						type:			'GET',
						url:			'https://instant-api.litmus.com/v1/clients',
						accepts:	'application/json',
						dataType:		'json',
						success: function(data: Array<string>, statusCode: string, xhr: any)
						{
							let namesInUse = self.LitmusNamesInUse();
							let names = [];
							for (let i = 0; i < data.length; i++)
							{
								if (namesInUse.indexOf(data[i]) === -1)
									names.push(data[i]);
							}
							callback(names);
						}
					}
				);
		}

		/**
		 * When Attach is called, it immediately asks Litmus to generate images.
		 * The process takes several seconds. So the LitmusViews are designed to wait
		 * until the first one or selected one has finished loading.
		 * @param emailMessage
		 */
		public StartLitmusGeneration() : void
		{
			if (!this._emailMessage || this._emailMessage.Errors.length)
				return;
			let llv = this.FindView(viewIDLoginLitmusView);
			if (llv && (<LitmusLoginView>llv).IsVisible())
				return;
//!!PENDING UNTESTED
			let self = this;
			self._currentEmailGuid = null;
			let authorizationToken = ViewsManager.GetLitmusBearerToken();
			if (!authorizationToken)
			{
				self.ResetLitmusViews();
				return;
			}

			let configs = [];
			for (let i = 0; i < self._views.length; i++)
			{
				if (self._views[i] instanceof LitmusView)
					configs.push({ 'client': self._views[i].ID() });
			}
			$.ajax(<JQueryAjaxSettings>{
				method: 'POST',
				datatype: 'json',
				contentType: 'application/json',
				async: true,
				url: 'https://instant-api.litmus.com/v1/emails',
				headers: {
					'Authorization': authorizationToken,
				},
				data: JSON.stringify({
					'html_text': self._emailMessage.BodyAsHtml,
					'plain_text': self._emailMessage.BodyAsPlainText,
					'subject': self._emailMessage.Subject ? self._emailMessage.Subject : 'Test subject line',
					'from_address': self._emailMessage.From ? self._emailMessage.From : 'User@Domain.com',
//					'from_display_name': 'Ms. User',
					'configurations' : configs
				})

			})
			.done(function(data: LitmusAPI_CreateEmailResponse, textStatus, jqXHR)
			{
				self._currentEmailGuid = data.email_guid;
				for (let i = 0; i < self._views.length; i++)
				{
					if (self._views[i] instanceof LitmusView)
						(<LitmusView>self._views[i]).SetEmailGuid(data.email_guid);
				}

			}).fail(function(jqXHR, textStatus, errorThrown)
			{
			});
		}

		/**
		 * Returns one of three states:
		 * A string, which is the full cookie.
		 * null which means there never was a cookie
		 * Empty string, which means the cookie needs to be refreshed.
		 */
		public static GetLitmusBearerToken(): string
		{
			let bearerCookie = ViewsManager.getCookie(cookieKeyLitmusOAuthBearerToken);
			if (bearerCookie !== '')
			{
				let bearerData = JSON.parse(bearerCookie);
				let expires = new Date(bearerData.absoluteExpiration);
				if (expires < new Date())
					return "";
				return bearerData.token;
			}
			else
			{
				return null;
			}
		}

		public AddLitmusViews(): void
		{
			let names = this.LitmusNamesInUse();
			for (let i = 0; i < names.length; i++)
				this.AddView(new LitmusView(names[i], (s)=> this.DelayedLoadThumbnails(s)));
			this.AddFinalLitmusView();
		}

		private AddFinalLitmusView(): void
		{
			let self = this;
			this.LitmusNamesNotUsed(function (s: Array<string>)
			{
				self.AddView(new AddLitmusView(s));
			});
		}

		public RemoveLitmusViews(): void
		{
			let self = this;
			let existing = [];
			for (let i = 0; i < self._views.length; i++)
				if (self._views[i] instanceof LitmusView)
					existing.push(self._views[i].ID);
			let id = '';
			while (id = existing.pop())
				this.RemoveView(id);
			this.RemoveView(viewIDAddLitmusView);
		}

		public ResetLitmusViews(): void
		{
			this.RemoveLitmusViews();
			this.FindView(viewIDLoginLitmusView).RenderView();
		}

// functions from http://www.w3schools.com/js/js_cookies.asp
// NOTE: Technobuddha has similar features, but they work against a cached value. We need to expect cookies to update from external sources
		public static setCookie(cname, cvalue, exseconds) {
			var d = new Date();
			d.setTime(d.getTime() + (exseconds*1000));
			var expires = "expires="+ d.toUTCString();
			document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/";
		}
		public static getCookie(cname) {
			var name = cname + "=";
			var decodedCookie = decodeURIComponent(document.cookie);
			var ca = decodedCookie.split(';');
			for(var i = 0; i <ca.length; i++) {
				var c = ca[i];
				while (c.charAt(0) === ' ') {
					c = c.substring(1);
				}
				if (c.indexOf(name) === 0) {
					return c.substring(name.length, c.length);
				}
			}
			return "";
		}
	}

	/**
	 * The framework for View classes used by HTML Preview.
	 */
	export abstract class BaseView
	{

		/**
		 * Supplies the style sheet class name associated with this view.
		 */
		protected abstract Css(): string;

		/**
		 * Each view has a fixed ID that is used to remember if it is selected or not.
		 * Examples: "Original", "PlainText", "Source", an the names of each email client as defined by Litmus.
		 */
		public abstract ID(): string;

		/**
		Reference to the same JQuery object created by RenderView
		*/
		protected viewContainer: JQuery = null;

		public abstract IsSelected(): boolean;

		/**
		 * Applies the latest email message to show
		 * @param emailMessage
		 */
		public abstract Attach(emailMessage: Modules.Service.EmailMessage);

		/**
		 * Creates the complete HTML of the view.
		 */
		public RenderView(): JQuery
		{
			let self = this;
			let container = this.viewContainer = $('<div>').addClass('view').addClass(this.Css()).attr('id', this.ID());
			return container;
		}

		/**
		 * Marks this as selected. Unmarks any existing selection.
		 * Does nothing if this already is selected.
		 */
		public abstract Select(): void;

		/**
		 * Called prior to unselect
		 */
		public Unselect(): void
		{
			
		}


		protected GetMissingContent(): JQuery
		{
			return $('<div>').addClass('error').text('Content not available');
		}

		protected GetViewsSelector(): string
		{
			return `${GetContainerSelector()} .${ViewsContainerCss}`;
		}

		public GetSelectedViewSelector(): string
		{
			return this.GetViewsSelector() + `>.${ViewSelectedCss}`;
		}

		public GetThisViewSelector(): string
		{
			return this.GetViewsSelector() + `>.${this.ID()}`;
		}
	}

	/**
	 * The framework for View classes used by HTML Preview.
	 */
	export abstract class BasePreviewableView extends BaseView
	{

		/**
		 * Supplies the label that identifies what this view displays.
		 */
		protected abstract Label(): string;


		/**
		EmailMessage that is active.
		*/
		protected emailMessage: Modules.Service.EmailMessage = null;


		public IsSelected(): boolean
		{
			return this.viewContainer.hasClass(ViewSelectedCss);
		}

		protected HasEmailMessage(): boolean
		{
			return this.emailMessage != null;
		}

		protected EmailMessageHasErrors(): boolean
		{
			return this.emailMessage != null && ((this.emailMessage.Errors != null) && (this.emailMessage.Errors.length > 0));
		}


		/**
		 * Applies the latest email message to show
		 * @param emailMessage
		 */
		public Attach(emailMessage: Modules.Service.EmailMessage)
		{
			this.emailMessage = emailMessage;
			this.Refresh();
		}

		/**
		 * Creates the complete HTML of the view.
		 */
		public RenderView(): JQuery
		{
			let self = this;
			let container = super.RenderView();
			container.append(this.RenderLabel());
			let info = this.RenderInfo();
			if (info)
				container.append(info);
			container.on
			(
				'click',
				function()
				{
					self.ClickEventHandler();
				}
			);
			return container;
		}

		/**
		 * Use when you want content before the label.
		 */
		protected RenderInfo(): JQuery
		{
			return null;
		}

		/**
		 * Creates the HTML of the label section. It should look like a rectangular button.
		 */
		protected RenderLabel(): JQuery
		{
			let container = $('<div>').addClass('label').append(
				$('<span>').text(this.Label())
			);
			return container;
		}

		/**
		 * Called each time a new emailMessage is attached to reflect it in the view if needed.
		 */
		protected Refresh(): void
		{
			if (!this.CanSelectWithError())
				this.viewContainer.toggleClass('contentNotAvailable', this.EmailMessageHasErrors());
		}
		
		/**
		 * Responds to a click. Changes the selection and updates the content to show area.
		 */
		protected ClickEventHandler():void
		{
			if (!this.EmailMessageHasErrors())
			{
				this.Select();
				this.ShowInPreview();
			}
		}

		/**
		 * Marks this as selected. Unmarks any existing selection.
		 * Does nothing if this already is selected.
		 */
		public Select(): void
		{
			if (this.CanSelectWithError() || !this.EmailMessageHasErrors())
			{
				this.viewContainer.trigger('unselect');

				this.viewContainer.addClass(ViewSelectedCss);
			}
		}

		public Unselect(): void
		{
			this.viewContainer.removeClass(ViewSelectedCss);
		}

		protected CanSelectWithError(): boolean
		{
			return false;
		}

		/**
		 * Sends its content (or "missing content") to the preview area.
		 */
		public ShowInPreview() : void
		{
			let previewContent = this.emailMessage ? this.GetPreviewContent() : this.GetMissingContent();
			let contentToShow = GetContentToShow();
			contentToShow.empty().append(previewContent);
		}

		/**
		 * Generates a Jquery object that will be the inner HTML of the bodyAsHtml element in preview.
		 */
		public abstract GetPreviewContent(): JQuery;

	}

	/**
	 * View that shows EmailMessage.BodyAsHtml. Uses the name "Original" as its label.
	 */
	export class OriginalView extends BasePreviewableView
	{
		/**
		 * Supplies the label that identifies what this view displays.
		 */
		protected Label(): string
		{
			return 'Original';
		}

		/**
		 * Supplies the style sheet class name associated with this view.
		 */
		protected Css(): string
		{
			return 'original';
		}

		/**
		 * Each view has a fixed ID that is used to remember if it is selected or not.
		 * Examples: "Original", "PlainText", "Source", an the names of each email client as defined by Litmus.
		 */
		public ID(): string
		{
			return viewIDOriginal;
		}

		protected CanSelectWithError(): boolean
		{
			return true;
		}

		/**
		 * Generates a Jquery object that will be the inner HTML of the bodyAsHtml element in preview.
		 */
		public GetPreviewContent(): JQuery
		{
			let content = this.emailMessage.BodyAsHtml;
		// assumes EmailGenerator has prepared <html> and <head> tags
			let doctype = "<!DOCTYPE HTML PUBLIC '-//W3C//DTD HTML 4.01 Transitional//EN' 'http://www.w3.org/TR/html4/loose.dtd'>";
			let dtre = /\<\!DOCTYPE.*\>/;
			let m = dtre.exec(content);
			if (m && m.length)
			{
				doctype = m[0].replace(/"/g, "'");
			}
			content = content.replace(dtre, ''); // temporarily strip doctype
			content = content.replace('<head>', '<head>\n<link href="Scripts/HTMLPreviewInIFrame.css" rel="stylesheet" type="text/css" >');
//			content = content.replace(/\n\r/g, ' ');
//			content = content.replace(/\n/g, ' ');
//			content = content.replace(/\r/g, ' ');
//			content = content.replace(/\t/g, ' ');

			content = doctype + content;
			let container = $('<iframe>').addClass('contentToShowIFrame');
			container.attr('srcdoc', content);	// attr applies html encoding for single and double quotes
			return container;
		}

	}

	/**
	 * View that shows EmailMessage.BodyAsPlainText. Uses the name "PlainText" as its label.
	 */
	export class PlainTextView extends BasePreviewableView
	{
		/**
		 * Supplies the label that identifies what this view displays.
		 */
		protected Label(): string
		{
			return 'PlainText';
		}

		/**
		 * Supplies the style sheet class name associated with this view.
		 */
		protected Css(): string
		{
			return 'plaintext';
		}

		/**
		 * Each view has a fixed ID that is used to remember if it is selected or not.
		 * Examples: "Original", "PlainText", "Source", an the names of each email client as defined by Litmus.
		 */
		public ID(): string
		{
			return viewIDPlainText;
		}

		/**
		 * Generates a Jquery object that will be the inner HTML of the bodyAsHtml element in preview.
		 */
		public GetPreviewContent(): JQuery
		{
			let container = $('<pre>').addClass(this.Css());
			container.text(this.emailMessage.BodyAsPlainText);
			return container;
		}

	}

	/**
	 * View that shows the raw html from EmailMessage.BodyAsHtml . Uses the name "Source" as its label.
	 */
	export class SourceView extends BasePreviewableView
	{
		/**
		 * Supplies the label that identifies what this view displays.
		 */
		protected Label(): string
		{
			return 'Source';
		}

		/**
		 * Supplies the style sheet class name associated with this view.
		 */
		protected Css(): string
		{
			return 'source';
		}

		/**
		 * Each view has a fixed ID that is used to remember if it is selected or not.
		 * Examples: "Original", "PlainText", "Source", an the names of each email client as defined by Litmus.
		 */
		public ID(): string
		{
			return viewIDSource;
		}

		/**
		 * Generates a Jquery object that will be the inner HTML of the bodyAsHtml element in preview.
		 */
		public GetPreviewContent(): JQuery
		{
			// https://gist.github.com/sente/1083506 with MIT license
			function formatXml(xml) {
                var formatted = '';
                var reg = /(>)(<)(\/*)/g;
                xml = xml.replace(reg, '$1\r\n$2$3');
                var pad = 0;
                jQuery.each(xml.split('\r\n'), function(index, node)
                {
                    var indent = 0;
                    if (node.match( /.+<\/\w[^>]*>$/ ))
                    {
                        indent = 0;
                    }
                    else if (node.match( /^<\/\w/ ))
                    {
                        if (pad != 0)
                        {
                            pad -= 1;
                        }
                    }
                    else if (node.match( /^<\w[^>]*[^\/]>.*$/ ))
                    {
                        indent = 1;
                    }
                    else
                    {
                        indent = 0;
                    }
                    var padding = '';
                    for (var i = 0; i < pad; i++)
                    {
                        padding += '  ';
                    }
                    formatted += padding + node + '\r\n';
                    pad += indent;
                });
                return formatted;
            }
			let content = this.emailMessage.BodyAsHtml;
			content = formatXml(content);

			content = HTMLEditor.HTMLEncode(content);

			// apply styles
			// locate attributes within tags

			let container = $('<pre>').addClass('originalAsSource');
			container.html(content);
			return container;
		}

	}

	/**
	 * View that shows the raw html from EmailMessage.BodyAsHtml . Uses the name "Source" as its label.
	 */
	export class JQuerySourceView extends SourceView
	{

		/**
		 * Generates a Jquery object that will be the inner HTML of the bodyAsHtml element in preview.
		 */
		public GetPreviewContent(): JQuery
		{
			const nestchars = '<span class="nestingtext">&nbsp;&nbsp;&nbsp;</span>';
			function convertElement(nodes: NodeList, nesting: string): string
			{
				let block = '';
				let needsBR = nodes.length > 1;
				for (let i = 0; i < nodes.length; i++)
				{
					let node = nodes[i];
					let name = node.nodeName.toLowerCase();
					switch (node.nodeType)
					{
						case 1:
							let noEndTag = false;
							let tag = nesting;
							if ((name === 'br') || (name === 'link'))
								noEndTag = true;
							tag += '<span class="enclosure">&lt;</span>';
							tag += `<span class="tagname">${name}</span>`;
							let size = 0;
							for (let j = 0; j < node.attributes.length; j++)
							{
								if (size > 80)
								{
									tag += '<br />' + nesting + nestchars;
									size = 0;
								}
								else 
									tag += ' ';

								tag += `<span class='attributename'>${node.attributes[j].name}</span>` +
									`<span class='attributevalue'>="${node.attributes[j].value}"</span>`;
								size += node.attributes[j].name.length + node.attributes[j].value.length;
							}
							if (noEndTag)
							{
								tag += '<span class="enclosure">/&gt;</span>';
							}
							else
							{
								tag += '<span class="enclosure">&gt;</span>';

								if (node.childNodes.length)
								{
									let inner = convertElement(node.childNodes, nesting + nestchars);
									if (inner.indexOf('<span') > -1)
										tag += '<br />' + inner + nesting;
									else
										tag += inner;
								}

								tag += '<span class="enclosure">&lt;/</span>';
								tag += `<span class="tagname">${name}</span>`;
								tag += '<span class="enclosure">&gt;</span>';
							}
							tag += '<br />';
							block += tag;
							needsBR = true;
							break;
						case 3:	// text
							let toOutput = node.nodeValue;
							toOutput = toOutput.replace(/\u00A0/g, '&nbsp;');	// will later get converted to &amp;nbsp;
							if (toOutput.trim().length > 0)
							{
								if (needsBR)
									block += nesting;
								block += toOutput
									.replace(/[\n\r]/g, '')
									.replace(/&/g, '&amp;')
									.replace(/'/g, '&#39;')
									.replace(/"/g, '&quot;');
								if (needsBR)
									block += '<br />';
							}
							break;
						case 8:	// comment
							break;
					}
				}
				return block;
			}

			let parser = new DOMParser();
			let doc = parser.parseFromString(this.emailMessage.BodyAsHtml, "text/html");

			let transform = convertElement(doc.childNodes, '');

			let content = '<!DOCTYPE html>' +
				'<html><head>' +
				'<link href="Scripts/HTMLPreviewInIFrame.css" rel="stylesheet" type="text/css" >'+
				'</head>' +
				'<body>' +
				'<pre class="originalAsSource">'+
				transform +
				'</pre></body></html>';


			let container = $('<iframe>').addClass('contentToShowIFrame');
			container.attr('srcdoc', content);	// attr applies html encoding for single and double quotes
			return container;

		}

	}

	/**
	 * Shows an image above the label.
	 * The image can have a delayed loading behavior, which requires another image that is assured to be local
	 * to be shown.
	 */
	export abstract class ThumbnailView extends BasePreviewableView
	{
		constructor (delayedLoadCallback: (success: boolean)=> void)
		{
			super();
			this._delayedLoadCallback = delayedLoadCallback;
		}
		protected _waitingImg: JQuery = null;
		protected _thumbnailImg : JQuery = null;
		protected _cannotLoad: JQuery = null;

		protected _delayedLoadCallback: (success: boolean)=> void;

		private _calledbackEnabled = true;

		protected Css(): string
		{
			return 'thumbnailcontainer';
		}

		protected GetLoadingUrl(): string
		{
			return 'Images/waiting-wheel-300x300.gif';
		}

		protected GetLoadingCss(): string
		{
			return 'waitingwheel';
		}

		protected GetInvalidImgUrl(): string
		{
			return 'Images/Errors/error.png';
		}

		protected abstract GetThumbnailImgUrl() : string;


		public RenderInfo(): JQuery
		{
			let thumbs = $('<div>').addClass('thumbnails');
			let self = this;
			this._cannotLoad = $('<div>').addClass('cannotLoadLabel').text('Fix errors first');
			this._waitingImg = $('<img>').addClass(this.GetLoadingCss()).attr('src', this.GetLoadingUrl()).attr('alt', 'loading');
			this._thumbnailImg = $('<img>').addClass('thumbnailimg').hide().attr('alt', this.Label())
				.on('load', function(evt)
				{
					self._waitingImg.hide();
					self._cannotLoad.hide();
					self._thumbnailImg.show();
					if (self._delayedLoadCallback && self._calledbackEnabled)
						self._delayedLoadCallback(true);
					if (self.IsSelected())
					{
						self.viewContainer.trigger('showSelected');
					}
				})
				.on('error', function(evt)
				{
					self._waitingImg.hide();
					self._cannotLoad.hide();
					self._thumbnailImg.show().attr('src', self.GetInvalidImgUrl()).addClass('invalid');
					if (self._delayedLoadCallback && self._calledbackEnabled)
						self._delayedLoadCallback(false);
				});
			thumbs.append(this._waitingImg, this._thumbnailImg, this._cannotLoad);
			return thumbs;
		}

		public WaitToLoad()
		{
			if (this.EmailMessageHasErrors())
			{
				this._waitingImg.hide();
				this._cannotLoad.show();
			}
			else
			{
				this._waitingImg.show();
				this._cannotLoad.hide();
			}
			this._thumbnailImg.hide().removeAttr('src').removeClass('invalid');
			this._calledbackEnabled = false;
		}

		public StartLoading()
		{
			this.WaitToLoad();
			if (!this.EmailMessageHasErrors())
			{
				this._thumbnailImg.attr('src', this.GetThumbnailImgUrl());
				this._calledbackEnabled = true;
			}
		}

		public LoadNow()
		{
			this._calledbackEnabled = false;
			this._waitingImg.hide();
			this._cannotLoad.hide();

			if (!this.EmailMessageHasErrors())
				this._thumbnailImg.attr('src', this.GetThumbnailImgUrl()).removeClass('invalid');
		}

	}

	/**
	 * Targets debugging thumbname views
	 */
	export class TestSuccessThumbnailView extends ThumbnailView
	{
		constructor(delayedLoadCallback: (success: boolean)=> void, unique: string)
		{
			super(delayedLoadCallback);
			this._unique = unique;
		}
		private _unique: string;

		protected Css(): string
		{
			return super.Css() + ' Success' + this._unique;
		}

		protected Label(): string
		{
			return 'Success' + this._unique;
		}

		public ID(): string
		{
			return 'Success' + this._unique;
		}

		protected GetThumbnailImgUrl(): string
		{
			return 'http://images.engineering.elizacorp.com.s3.amazonaws.com/b93bb095341c029c404916707590e8dc933e62fd.jpg';
		}

		public GetPreviewContent(): JQuery
		{
			return $('<div>').html('Image loaded');
		}
	}

	/**
	 * Targets debugging thumbname views
	 */
	class TestFailedThumbnailView extends ThumbnailView
	{
		constructor(delayedLoadCallback: (success: boolean)=> void)
		{
			super(delayedLoadCallback);
		}


		protected Css(): string
		{
			return super.Css() + ' FailedThumbnail';
		}

		protected Label(): string
		{
			return 'FailedThumbnail';
		}

		public ID(): string
		{
			return 'FailedThumbnail';
		}

		protected GetThumbnailImgUrl(): string
		{
			return 'Images/DoesNotExist.png';
		}

		public GetPreviewContent(): JQuery
		{
			return $('<div>').html('Image failed to load');
		}
	}

	/**
	 * View that shows BodyAsHtml formatted by Litmus and displayed in the form of 
	 * an image supplied by the Litmus API. There are multiple views, where each
	 * covers a specific email client, using IDs for those clients defined by Litmus.
	 */
	export class LitmusView extends ThumbnailView
	{
		constructor(emailClientID: string, delayedLoadCallback: (success: boolean)=> void)
		{
			super(delayedLoadCallback);
			this._label = LitmusView.GetDisplayName(emailClientID);
			this._id = emailClientID;
		}

		/**
		Required to do any loading. It is the value returned by https://instant-api.litmus.com/v1/emails
		and passed to the img tag urls.
		*/
		private _emailGuid: string;

		/**
		 * Establishes the emailGuid and prepares the URLs needed for thumbnail and full image
		 * throw Litmus API. If the View has been asked to Start loading or LoadNow, these actions
		 * have been postponed and will resume now.
		 * @param emailGuid
		 */
		public SetEmailGuid(emailGuid: string, retryCount?: number)
		{
			if (Object.isNullOrUndefined(retryCount))
				retryCount = 0;
			let self = this;
			this._thumbnailImageUrl = null;
			this._fullImageUrl = null;
			self._emailGuid = emailGuid;

			$.ajax(<JQueryAjaxSettings>{
				method: 'GET',
				datatype: 'json',
				async: true,
				url: `https://instant-api.litmus.com/v1/emails/${emailGuid}/previews/${this.ID()}`
			}).done(function(data: LitmusAPI_RequestPreviewResponse, textStatus, jqXHR)
			{
				self._fullImageUrl = data.full_url;
		//		self._thumbnailImageUrl = data.thumb_url;
				self._thumbnailImageUrl = data.thumb450_url;
				switch (self._loadMode)
				{
					case 'start':
						self._loadMode = 'none';
						self.StartLoading();
						break;
					case 'now':
						self._loadMode = 'none';
						self.LoadNow();
						break;
				}
			}).fail(function(jqXHR, textStatus, errorThrown)
			{
				if ((jqXHR.status === 504) && (retryCount < 3))
				{
					self.SetEmailGuid(emailGuid, retryCount+1);	// RECURSION
				}
				else
				{
					self._waitingImg.hide();
					self._cannotLoad.hide();
					self._thumbnailImg.show().attr('src', self.GetInvalidImgUrl()).addClass('invalid');
				}
			});
		}

		/**
		 * Supplies the label that identifies what this view displays.
		 */
		protected Label(): string
		{
			return this._label;
		}
		private _label: string;

		protected Css(): string
		{
			return super.Css() + ' litmus ' + this.ID();
		}

		/**
		 * Name of the email client as defined by Litmus.
		 */
		public ID(): string
		{
			return this._id;
		}
		private _id: string;

		public Attach(emailMessage: Modules.Service.EmailMessage)
		{
			super.Attach(emailMessage);
			this._emailGuid = null;
			this._loadMode = 'none';
		}


		protected RenderLabel(): JQuery
		{
			let self = this;
			let container = super.RenderLabel();
//			let img = $('<img>').attr('src', 'Images/Icons/16/CD0A0A/close.png').addClass('closebtn').attr('title', 'remove this email client')
			let img = $('<span>').addClass('ui-icon ui-icon-trash closebtn').attr('title', 'remove this email client')
			.on('click', function(evt)
			{
				evt.stopImmediatePropagation();
				Dialogs.confirm({'message': `Do you want to remove the email client ${self.Label()}?`, 'title': 'Remove this email client'})
				.done(function()
				{
					self.viewContainer.trigger('removeName', self.ID());
				});

			});
			container.append(img);
			return container;
		}

		protected GetThumbnailImgUrl(): string
		{
			return this._thumbnailImageUrl;
		}

		private _thumbnailImageUrl = null;

		private _fullImageUrl = null;

		/**
		 * Generates a Jquery object that will be the inner HTML of the bodyAsHtml element in preview.
		 */
		public GetPreviewContent(): JQuery
		{
			let ov = new OriginalView();
			let fakeEM = new Modules.Service.EmailMessage();
			fakeEM.BodyAsHtml = '<!DOCTYPE html>\n<html><head><title></title>' +
				'<style type="text/css">img{max-width:100%;}</style>' +
				'</head><body>' + 
				`<img src='${this._fullImageUrl}' alt='Content for ${this.Label()}'></img>` +
				'</body></html>';
			ov.Attach(fakeEM);
			return ov.GetPreviewContent();

/*
			if (this._fullImageUrl)
				return $('<img>').addClass('litmusimage').attr('src', this._fullImageUrl);
			return $();
*/
		}

		private _loadMode = 'none';

		/**
		 * If emailguid is not established, it postpones this action until SetEmailGuid occurs
		 */
		public StartLoading()
		{
			if (this._emailGuid)
			{
				super.StartLoading();
			}
			else
			{
				this.WaitToLoad();
				this._loadMode = 'start';
			}
		}

		/**
		 * If emailguid is not established, it postpones this action until SetEmailGuid occurs
		 */
		public LoadNow()
		{
			if (this._emailGuid && this._fullImageUrl)
				super.LoadNow();
			else
			{
				this._loadMode = 'now';
				if (!this.emailMessage || !this.emailMessage.Errors.length)
				{
					this._waitingImg.show();
					this._cannotLoad.hide();
				}
				else
					this._waitingImg.hide();
			}
		}


		public static GetDisplayName(litmusName: string): string
		{
			if (LitmusView._savedNameMap[litmusName] !== undefined)
				return LitmusView._savedNameMap[litmusName];

			let workproduct = litmusName;

			let platforms = {
				'ANDROID': 'Android',
				'CHROME': 'Chrome',
				'FF': 'FireFox',
				'IPAD': 'IPAD',
				'IPADMINI': 'iPAD Mini',
				'IPHONE': 'iPHONE',
				'PLAINTEXT': 'Plain Text'
			};
			let apps =
			{
				'AOLONLINE': 'AOL Online',
				'COMCAST': 'Comcast',
				'GMAILAPP': 'Gmail/Old',
				'GMAILIMAP': 'Gmail/IMAP',
				'APPMAIL': 'AppMail',
				'FREENETDE': 'FREENETDE',
				'GMAILNEW': 'Gmail/New',
				'GMXDE': 'GMXDE',
				'GOOGLEAPPS': 'GOOGLEAPPS',
				'GOOGLEINBOX': 'GOOGLEINBOX',
				'MAILRU': 'MAILRU',
				'OFFICE365': 'Office 365',
				'OUTLOOKCOM': 'Outlook.com',
				'TERRA': 'TERRA',
				'WEBDE': 'WEBDE',
				'YAHOO': 'Yahoo!',
				'COLORBLIND': 'COLORBLIND',
				'NOTES': 'Notes',
				'OL': 'Outlook',
				'THUNDERBIRDLATEST': 'Thunderbird',
				'WINDOWS10MAIL': 'Windows 10 mail'

			};
			let platform = '';
			for (let key in platforms)
				if (workproduct.indexOf(key) === 0)
				{
					platform = platforms[key];
					workproduct = workproduct.replace(key, '');
					break;
				}
			let app = '';
			for (let key in apps)
				if (workproduct.indexOf(key) === 0)
				{
					app = apps[key];
					workproduct = workproduct.replace(key, '');
					break;
				}
			let vers = workproduct;	// remainder

			let full = '';
			if (platform.length && !app.length)
			{
				full = platform + ' ' + workproduct;
			}
			else
			{
				full = app + ' ';
				if (vers.length)
					full += vers + ' ';
				if (platform.length)
					full += 'on ' + platform;
			}
			LitmusView._savedNameMap[litmusName] = full;
			return full;
		}

		private static _savedNameMap: StringDictionary<string> = {};
	}

	/**
	 * This pretends to be a view, but it is really a control shown like a label.
	 * It provides a dropdown where the user can pick an email client.
	 * The new client will be saved with the user's list of clients and inserted before the AddLitmusView
	 */
	export class AddLitmusView extends BaseView
	{
		constructor (names: Array<string>)
		{
			super();
			this._names = names;
		}
		private _names: Array<string> = null;

		private _addControl: JQuery = null;

		/**
		 * Supplies the style sheet class name associated with this view.
		 */
		protected Css(): string
		{
			return 'addlitmusclient';
		}

		/**
		 * Each view has a fixed ID that is used to remember if it is selected or not.
		 * Examples: "Original", "PlainText", "Source", an the names of each email client as defined by Litmus.
		 */
		public ID(): string
		{
			return viewIDAddLitmusView;
		}

		public IsSelected(): boolean
		{
			return false;
		}

		public Attach(emailMessage: Modules.Service.EmailMessage)
		{
		}

		/**
		 * Creates the complete HTML of the view.
		 */
		public RenderView(): JQuery
		{
			let choices: StringDictionary<string> = {};
			for (let i = 0; i < this._names.length; i++)
				choices[this._names[i]] = LitmusView.GetDisplayName(this._names[i]);
			let self = this;
			let container = super.RenderView();
			container.append($('<span>').html('Add&nbsp;'));
			container.append(this._addControl = $('<div name="addcontrol">').dropdown({
				choices: choices,
				limitToChoices: false,
				showMatchesOnly: false,
				placeholder: 'Select one',
				sortBy:	'text',
			})).
			on('update', function(evt)
			{
				let name = self._addControl.val();
				if (name)
				{
					self.viewContainer.trigger('addName', name);
				// expects ViewManager to delete this instance and create a replacement for it with updated names list
				}
			});
			this._addControl.val('');
			return container;
		}

		/**
		 * Marks this as selected. Unmarks any existing selection.
		 * Does nothing if this already is selected.
		 */
		public Select(): void
		{
		}


	}

	/**
	 * Appears instead of LitmusViews if there is no cookie called 'LitmusOAuth'
	 * to supply the OAuth bearer token needed for requests to Litmus' Instance API.
	 * It works together with the Litmus OAuth API to establish that cookie.
	 * https://docs.litmus.com/docs/oauth-integration-guide
	 * It is normally hidden. However, when an email is attached, it determines
	 * if the cookie is missing and shows itself as a "start here" button.
	 * Once clicked, it sets up the Preview area with an iframe that will invoke 
	 * the litmus oauth API: https://litmus.com/oauth/authorize.
	 * Litmus will communicate with a separate Web Service, the LitmusCommunication project,
	 * through this URL:
	 * https://litmus.elizalive.com:4443/api/oauth/registercode
	 * After setting up the iframe, this view starts an interval timer that polls
	 * the web service through its getcode function until it is notified of success or failure.
	 * Either result means the iframe is done and can be removed.
	 * If it gets a successful result, it contains a code supplied by Litmus
	 * that is required to continue in the steps of generating an OAuth bearer token.
	 * This view will take those steps and store the bearer token in the 'LitmusOAuth' cookie.
	 * If it gets a failure result, continue to show itself so the user can attempt to login again.
	 * Users MUST have a valid Litmus login.
	 */
	export class LitmusLoginView extends BaseView
	{
		private _label: JQuery = null;
		private _loggingIn = false;
		private _loginCounter = 0;
		private _loginTimer = 0;
		private _viewsActivated = false;
		private _visible = true;

		/**
		 * Supplies the style sheet class name associated with this view.
		 */
		protected Css(): string
		{
			return 'litmuslogin';
		}

		public ID(): string
		{
			return viewIDLoginLitmusView;
		}

		public IsSelected(): boolean
		{
			return false;
		}

		public IsVisible() : boolean
		{
			return this._visible;
		}

		/**
		 * The first time called and there is a login cookie, it installs the rest of the Litmus views.
		 * @param emailMessage
		 */
		public Attach(emailMessage: Modules.Service.EmailMessage)
		{
/*
			if (!this._viewsActivated && ViewsManager.GetLitmusBearerToken())
			{
				this._viewsActivated = true;
				this.viewContainer.trigger('addLitmusViews');
			}
*/
		}

		/**
		 * Creates the complete HTML of the view.
		 * this is designed to be re-entrant
		 */
		public RenderView(): JQuery
		{
			let self = this;
			let container = this.viewContainer;
			if (container)
			{
				container.empty().show();
				this._visible = true;
			}
			else
			{
				container = super.RenderView();
				this._label = $('<span>').text('Access Client Views');
				container.append(this._label);
				container.on('click', function(evt)
				{
					if (!self._loggingIn)
					{
						self.viewContainer.trigger('unselect');

						self.LoginIfInvalidBearerToken();
					}
					else
						self.EndLoginWithError();
				});
			}

			return container;
		}

		protected LoginIfInvalidBearerToken(): void
		{
			let bearerToken = ViewsManager.GetLitmusBearerToken();
			if (bearerToken)
				this.SwitchToLitmusViews();
			else
				this.StartLogin();
/*
		// check for an expired token and rerun the litmus authorize process.
			let bearerCookie = ViewsManager.getCookie(cookieKeyLitmusOAuthBearerToken);
			if (bearerCookie != "")
			{
				let bearerData = JSON.parse(bearerCookie);
				let expires = new Date(bearerData.absoluteExpiration);
				if (expires < new Date())
				{
		// Litmus will execute a "refresh token" for us, avoiding the login prompt.
					this.StartLogin();
				}
				else // we have a valid cookie. No need to show this view
				{
					this.SwitchToLitmusViews();
				}
			}
			else
				this.StartLogin();
*/
		}

		protected StartLogin(): void
		{
			let self = this;
			this._loggingIn = true;
			this._loginCounter = 0;
			this._label.text('See the login area');

			let client_id = '03a1cafe0e01868a44eff23b7c3e623003284469d838123877b7a82a6c960176';

		// the state ensures that any requests made to the web service are intended for this instance.
			let state = Guid.newGuid();
			
			let redirectTo = 'https://litmus.elizalive.com:4443/api/oauth/registercode';
			let getCodeAPI = `https://litmus.elizalive.com:4443/api/oauth/getbearertoken?state=${state}`;

			let url = `https://litmus.com/oauth/authorize?response_type=code&client_id=${client_id}&redirect_uri=${encodeURIComponent(redirectTo)}&state=${state}&scope=full`;

			let previewContent = $('<iframe>').addClass('contentToShowIFrame');
			previewContent.attr('src', url);
			let contentToShow = GetContentToShow();
			contentToShow.empty().append(previewContent);
		// at this time, the iframe will be under control of Litmus, which is supplying HTML to ask for
		// a login. When that iframe is finished, we only know by a response
		// from the getcode function of our web service.

			let waitingForAjax = false;
			this._loginTimer = window.setInterval(()=>
			{
				self._loginCounter++;
				if (self._loginCounter > 60 * 20)
				{
					self.EndLoginWithError();
					return;
				}

				if ((this._loginTimer !== 0) && !waitingForAjax)
				{
					waitingForAjax = true;
					$.ajax({
							type: 'GET',
							url: getCodeAPI,
							dataType: 'text',
						})
						.done(function(data: string, textStatus, jqXHR)
						{
							if (data.startsWith('{'))
							{
								let litmusPayload = <LitmusAPI_GetTokenResponse>JSON.parse(data);
								self.EndLoginWithSuccess(litmusPayload, redirectTo);
							}
							else if (self._loginTimer !== 0)
								if (data !== 'Waiting') // is 'Error' or 'State is invalid [state]'
									self.EndLoginWithError();
							
						})
						.fail(function(jqXHR, textStatus, errorThrown)
						{
							if (self._loginTimer !== 0)
								self.EndLoginWithError();
						})
						.always(() => waitingForAjax = false);
				}
			}, 1000);
		}

		private EndLoginTasks() : void
		{
			window.clearInterval(this._loginTimer);
			this._loginTimer = 0;
			this._loggingIn = false;
		// remove the iframe
			let contentToShow = GetContentToShow();
			contentToShow.empty();
			this.viewContainer.trigger('showSelected');
		}

		protected EndLoginWithSuccess(tokenResponse: LitmusAPI_GetTokenResponse, redirectUri: string): void
		{
			let self = this;
			this.EndLoginTasks();
			//!PENDING: Cookie should be specific to the Nova user display name and never time out.
			// It should contain both the bearer token and the expiration time based on Now + expires_in
			let expiration = new Date().valueOf() + tokenResponse.expires_in * 1000;
			let cookiedata = `{"token": "${tokenResponse.token_type} ${tokenResponse.access_token}", "absoluteExpiration": ${expiration}}`;
			ViewsManager.setCookie(cookieKeyLitmusOAuthBearerToken, cookiedata, 365 * 24 * 60 * 60);
			this.SwitchToLitmusViews();
		}


		public EndLoginWithError() : void
		{
			this.EndLoginTasks();
			this._label.text('Access Client Views');
		}

		protected SwitchToLitmusViews(): void
		{
			this.viewContainer.hide();
			this._viewsActivated = true;
			this._visible = false;
			this.viewContainer.trigger('addLitmusViews');

		}

		/**
		 * Marks this as selected. Unmarks any existing selection.
		 * Does nothing if this already is selected.
		 */
		public Select(): void
		{

		}

		public Unselect(): void
		{
			super.Unselect();
			this.EndLoginWithError();
		}

	}

	/**
	Used by https://litmus.com/oauth/token as the response data 
	*/
	interface LitmusAPI_GetTokenResponse
	{
		access_token: string,
		expires_in: number,
		token_type: string,
	}

	interface LitmusAPI_CreateEmailResponse
	{
		'email_guid': string
	}

	interface LitmusAPI_RequestPreviewResponse
	{
		'full_url': string,
		'thumb_url': string,
		'thumb450_url': string
	}
}