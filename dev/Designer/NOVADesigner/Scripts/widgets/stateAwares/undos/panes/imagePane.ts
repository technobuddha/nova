namespace Widget.ImagePane
{
	//#region Options
	export interface Options	extends Widget.Pane.Options
	{
	}
	//#endregion
	//#region Widget
	export interface Widget		extends Widget.Pane.Widget
	{
		options:									Options;

		_checkDuplicate():							void;

		setValue(value: Images.Image):				JQueryPromise<void>;
		getValue():									Images.Image;
	}
	//#endregion

	$.widget
	(	'eliza.imagePane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Image',
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let element		= widget.element;

				widget._super();

				element
				.addClass('imagePane')
				//#region form
				.append
				(	UI.Form.create
					(
						{
							columnWidth:	400,
							rows:
							[
								{
									columns:
									[
										UI.Field.hidden
										(
											[
												{
													name:	'originalCustomerID',
												}
											]
										)
									]
								},
								{
									custom:	$('<td colspan="3" class="image">').append( $('<img>') )
								},
								{
									errorMessageName:	'isDuplicate',
								},
								{
									label:			'Identifier',
									columns:
									[
										$('<div name="id">').paragraph( { readonly: true } )
									]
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
										$('<fieldset name="color">').colorGroup()
									]
								},
								{
									label:			'Description',
									columns:
									[
										$('<div name="description">').paragraph( { trim: true, required: true, placeholder: 'Description', title: 'Description', label: 'Description' } )
									]
								},
								{
									label:			'Tags',
									columns:
									[
										$('<div name="tags">').paragraph( { trim: true, compressWhitespace: true, lowerCase: true, placeholder: 'Tags', title: 'Tags', label: 'Tags' } )
									]
								},
								{
									label:			'Deprecated',
									columns:
									[
										$.eliza.onoffSwitch( { textMode: 'yes-no' }).element.attr('name', 'deprecated')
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
				)
				//#endregion
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					new Tools.Button
					(
						{
							icon:		'eliza-icon-save',
							label:		'Save',
							onClick:	() => { widget.save();										},
							enabled:	() => { return element.find('[errorID]').length === 0;		}
						}
					)
				] as Array<Tools.Item>
			},
			//#endregion
			//#region override(pane) _save
			/**
			 *	@description			Implement the virual method for saveAs
			 */
			_save:						function()
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							Images.Service.set(widget.getValue())
							.done
							(	function()
								{
									widget._setOption('dirty', false);
									defer.resolve();
								}
							)
							.fail(defer.reject)
							;
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region _checkDuplicate
			_checkDuplicate:			function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let id			= element.find('[name=id]').val();
				let customerID	= +element.find('[name=customerID]').val();
				let original	= +element.find('[name=originalCustomerID]').val();

				Errors.clear(element.find('[name=isDuplicate]'));

				if(customerID !== original)
				{
					Images.Service.exists(id, customerID)
					.done
					(	function(exists)
						{
							if(exists)
							{
								let msg	= `Customer "${Customers.get(customerID)}" already has this image uploaded.`;

								Errors.set(element.find('[name=isDuplicate]').text(msg), msg);
							}
						}
					);
				}
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:				function()
			{
				return 'Image';
			},
			//#endregion
			//#region override(pane) setValue
			setValue:					function(image)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(image instanceof Images.Image)
				{
					let w	= image.Width;
					let h	= image.Height;

					if(w > 200 || h > 200)
					{
						if(w > h)	{ h = h/w * 200; w = 200; }
						else		{ w = w/h * 200; h = 200; }
					}

					element.find('.image img').attr('src', image.URL()).css({ width: w, height: h});

					element.find('[name=id]').val(image.ID);
					element.find('[name=filename]').val(image.Filename);
					element.find('[name=customerID]').val(image.CustomerID);
					element.find('[name=color]').val(image.Color);
					element.find('[name=description]').val(image.Description);
					element.find('[name=tags]').val(image.Tags ? image.Tags.join(' '): String.empty);
					element.find('[name=deprecated]').val(image.Deprecated);
					element.find('[name=dimensions]').val(`${image.Width} x ${image.Height}`);

					element.find('[name=originalCustomerID]').val(image.CustomerID);

					widget._setOption('title', `Image ${image.ID}`);
				}
				else
					throw new Error('setValue must be called with an Image');
			},
			//#endregion
			//#region override(pane) getValue
			getValue:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let image	= new Images.Image();

				image.ID			= element.find('[name=id]').val();
				image.CustomerID	= element.find('[name=customerID]').val();
				image.Filename		= element.find('[name=filename]').val();
				image.Color			= element.find('[name=color]').val();
				image.Description	= element.find('[name=description]').val();
				image.Tags			= element.find('[name=tags]').val().split(' ');
				image.Deprecated	= element.find('[name=deprecated]').onoffSwitch('getValue');

				if(image.Tags && (image.Tags.length === 0 || (image.Tags.length === 1 && image.Tags[0] === String.empty)))
					image.Tags		= null;

				return image;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	imagePane(options?: Widget.ImagePane.Options, element?: JQuery): Widget.ImagePane.Widget;
}

interface JQuery
{
	imagePane(...args: any[]):		any;
}

