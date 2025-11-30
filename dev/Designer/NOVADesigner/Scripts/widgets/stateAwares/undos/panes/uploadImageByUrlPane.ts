namespace Widget.UploadImageByUrlPane
{
	/**
	 * Dialog that allows the user to upload an image by its URL.
	 * If successful, a new image is added to the library for a given customer.
	 * The UI will request values and attach the various image fields to the stored data.
	 * @param url - Source url.
	 * @param appId - The application currently requesting the upload. It will be used to resolve the customerId.
	 * @promise - Returns an Images.Image refering to the newly created record.
	 */
	export function UploadImageByUrlDialog(url: string, appId: number): JQueryPromise<Images.Image>
	{
		return $.Deferred<Images.Image>(function(defer)
		{
			Customers.Service.getCustomerIdForApplication(appId)
				.done(function(customerId)	// when 0, it means no match
					{
						let okID	= $.uniqueId();
						let pane = $('<div>').uploadImageByUrlPane({ customerId: customerId })
							.on('errorChange',
								function()
								{
									let error = $(this).find('[errorID]').length;
									$('#' + okID).button('option', 'disabled', !!error);
								})
							.val(url);
						let content = $('<div>');
						content.append($('<div>').html(`<p>This address points to an image not found in the Image Library:</p><pre>${url}</pre><p>Use the fields below to upload it into the Image Library.</p>`));
						content.append(pane);
						Dialogs.action(
							{
								title:	 'Upload the image into the Image Library',
								message: content,
								buttons:					
								[
									{
										action:		'ok',
										id:			okID,
										text:		'OK',
										icons:		{ primary: 'ui-icon-check' },
										disabled:	true
									}
								],
								width:						800,
//								cancel?:					ActionButton;
//								className:					null;
							}
						)
						.done(function()
							{
								pane.uploadImageByUrlPane('save')
									.done(function(imageData)
										{
											defer.resolve(imageData);
										})
									.fail(function()
									{
										Dialogs.message('Error', 'Failed to save the image.')
											.always(defer.reject);
									});
							})
						.fail(defer.reject);
					})
				.fail(defer.reject);
		}).promise();
	}


	//#region Options
	export interface Options	extends Widget.Pane.Options
	{
		customerId:									number,
	}
	//#endregion
	//#region Widget
	export interface Widget		extends Widget.Pane.Widget
	{
		options:									Options;
		_url:										string;	// holds the current url
		_width:										number;	// resolved from image
		_height:									number;	// resolved from image
		_error:										boolean;

		_checkDuplicate():							void;
		_save():									JQueryPromise<Images.Image>;

		setValue(url: string):						JQueryPromise<void>;
		getValue():									string;
	}
	//#endregion

	$.widget
	(	'eliza.uploadImageByUrlPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Upload an Image',
				customerId:				null
			},
			//#endregion
			_url:				'',	// holds the current value
			_width:				null,	// resolved from image
			_height:			null,	// resolved from image
			_error:				false,

			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let element		= widget.element;

				widget._super();

				element
				.addClass('uploadImageByUrlPane')
				//#region form
				.append
				(	UI.Form.create
					(
						{
							columnWidth:	400,
							rows:
							[
								{
									custom:	$('<td colspan="3" class="image">')	// inner content should be the img tag
								},
								{
									errorMessageName:	'errorMessage',
								},
								{
									label:			'Filename',
									columns:
									[
										$('<div name="filename">').paragraph( { trim: true, required: true, placeholder: 'Filename' } )
									]
								},
								{
									label:			'Customer',
									columns:
									[
										$('<div name="customerID">')
										.dropdown
										(
											{
												required:		true,
												title:			'Customer',
												placeholder:	'Customer',
												choices:		Customers.select,
												sortBy:			'text',
											}
										)
										.on('update',	() => widget._checkDuplicate())
									]
								},
								{
									label:			'Color',
									columns:
									[
										$('<fieldset name="color">').colorGroup()	//!!! to findDominateColor
									]
								},
								{
									label:			'Description',
									columns:
									[
										$('<div name="description">').paragraph({
											trim: true,
											required: true,
											placeholder: 'Description',
											title: 'Description',
											label: 'Description'
										})
									]
								},
								{
									label:			'Tags',
									columns:
									[
										$('<div name="tags">').paragraph({
											trim: true,
											compressWhitespace: true,
											lowerCase: true,
											placeholder: 'Tags',
											title: 'Tags',
											label: 'Tags'
										})
									]
								},
								{
									label:			'Dimensions',
									columns:
									[
										$('<div name="dimensions">').paragraph( { readonly: true } )
									]
								},
							]
						}
					)
				);
				//#endregion
			},
			//#endregion
			_beforeSave:				function()
			{
				let widget = <Widget>this;
				let element = widget.element;

				return $.Deferred<void>(function(defer)
				{
					if (element.find('[errorID]').length === 0)
						defer.resolve();
					else
						defer.reject();
				}).promise();
			},

			//#region override(pane) _save
			/**
			 *	@description			Implement the virual method for saveAs
			 */
			_save:						function()
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;

				return $.Deferred<Images.Image>(function(defer)
				{
					widget._super()
					.done
					(function()
						{
							let image = element.find('.image>img');
							let dataURI = image.attr('src');
							let filename = element.find('[name=filename]').text();
							let customerID = +element.find('[name=customerID]').val();
							let color = +element.find('[name=color]').val();
							let description = (element.find('[name=description]').val() as string);
							let tags = (element.find('[name=tags]').val() as string).trim().compressWhitespace().split(' ');

							if (tags.length === 0) tags = null;

							Images.Service.captureFromURL(dataURI, filename, customerID, color, description, tags, widget._width, widget._height,
								false)
							.done(function(imageData)
								{
									let typedImage = new Images.Image(imageData);
									widget._setOption('dirty', false);
									defer.resolve(typedImage);
								})
							.fail(defer.reject);

						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region _checkDuplicate
			_checkDuplicate:			function()
			{
/* Unfinished. Errors.set is wrong. We don't have a way to get the id needed to pass into Images.Service.exists...
				let widget		= <Widget>this;
				let element		= widget.element;
				let id			= element.find('[name=id]').val();
				let customerID	= +element.find('[name=customerID]').val();

				Errors.clear(element.find('[name=errorMessage]'));

				if (customerID)
					Images.Service.exists(id, customerID)
						.done
						(function(exists)
							{
								if (exists)
								{
									let msg = `Customer "${Customers.get(customerID)}" already has this image uploaded.`;

									Errors.set(UI.Field.text(msg), msg);
								}
							}
						);
*/
			},
			//#endregion
			//#region override(pane) setValue
			setValue:					function(url)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;
				let m = /\/([^\/]*\.[A-Za-z]+)$/.exec(url);
				if (!m)
				{
					let em = element.find('[name=errorMessage]');
					em.text('Image not supported. The file name contains an unknown file extension.');
					Errors.set(em, em.text());
					return;
				}
				widget._url = url;
				let container = element.find('.image');
				let img = $('<img>');
				container.empty().append(img);
				let imgEl = img[0] as HTMLImageElement;
				imgEl.onload = function(evt)
				{
					widget._width = imgEl.width;
					widget._height = imgEl.height;
					element.find('[name=filename]').val(m[1]);
					element.find('[name=customerID]').val(options.customerId);
					let color = 0;
					try
					{
					// images on external domains cannot be processed by findDominateColor because the canvas.getImageData function
					// demands CORS support. http://stackoverflow.com/questions/22097747/how-to-fix-getimagedata-error-the-canvas-has-been-tainted-by-cross-origin-data
					// We can live without findDominateColor's selection.
						color = Widget.ImageUploadPane.findDominateColor(imgEl);
					}
					catch(ex)
					{
						
					}
					element.find('[name=color]').val(color);
					element.find('[name=description]').val('');
					element.find('[name=tags]').val('');
					element.find('[name=dimensions]').val(`${widget._width} x ${widget._height}`);

					// now that we have the actual size, ensure the visual is a limited size
					let w	= imgEl.width;
					let h	= imgEl.height;

					if(w > 200 || h > 200)
					{
						if(w > h)	{ h = h/w * 200; w = 200; }
						else		{ w = w/h * 200; h = 200; }
						imgEl.width = w;
						imgEl.height = h;
					}
					widget._checkDuplicate();
				};
				imgEl.onerror = function(evt)
				{
					let msg = 'Could not retrieve the image.';
					Errors.set(element.find('[name=errorMessage]').text(msg), msg);
				};
				imgEl.src = url;

			},
			//#endregion
			//#region override(pane) getValue
			getValue:					function() : string
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				return widget._url;
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:				function()
			{
				return 'Upload Image from Url';
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	uploadImageByUrlPane(options?: Widget.UploadImageByUrlPane.Options, element?: JQuery): Widget.UploadImageByUrlPane.Widget;
}

interface JQuery
{
	uploadImageByUrlPane(...args: any[]):		any;
}

