namespace Widget.ImageSearchPane
{
	//#region Options
	export interface Options		extends Widget.SearchPane.Options
	{
	}
	//#endregion
	//#region Widget
	export interface Widget			extends Widget.SearchPane.Widget
	{
		options:																				Options;

		itemsPerPage:																			number;

		_editImage(imageID: string, customerID: number):										void;
		_preparingEdit: boolean;
	}
	//#endregion

	$.widget
	(	'eliza.imageSearchPane',
		$.eliza.searchPane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				itemsPerPage:		50,
				title:				'Image Search',
				resultsTip:			'Click on an image to edit its metadata.',
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				widget._preparingEdit = false;

				element
				.addClass('imageSearchPane')
				;
			},
			//#endregion
			//#region override(searchPane) _clear
			_clear:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('[name=color]').colorGroup('setValue', null);
				widget._super();
			},
			//#endregion
			//#region override(searchPane) _criteriaForm
			_criteriaForm:			function()
			{
				let widget		= <Widget>this;

		return	$('<div class="criteria">')
				.append
				(	$('<div class="column">')
					.append
					(	$('<div class="row complex">')
						.append
						(	$('<div class="label">').text('Identifier'),
							$('<div class="input">').append
							(	$('<p name="id" class="field clearable">')
								.paragraph
								(
									{
										title:				'Identifier',
										placeholder:		'Identifier',
										pattern:			'(http://[a-zA-Z0-9\.]+/)?[0-9a-f]{40}(\.(jpg|jpeg|gif|tiff|png))?',
										patternMessage:		'Identifier must be 40 hexidecimal characters',
										trim:				true,
									}
								)
							)
						),
						$('<div class="row complex">')
						.append
						(	$('<div class="label">').text('Filename'),
							$('<div class="input">').append
							(	$('<p name="filename" class="field clearable">')
								.paragraph
								(
									{
										title:				'Filename',
										placeholder:		'Filename',
										trim:				true,
									}
								)
							)
						),
						$('<div class="row">')
						.append
						(	$('<div class="label">').text('Customer'),
							$('<div class="input">').append
							(
								$('<div name="customerID" class="field clearable">')
								.dropdown
								(
									{
										title:				'Customer',
										placeholder:		'Customer',
										choices:			Customers.select,
										sortBy:				'text',
										nullChoice:			String.empty,
									}
								)
							)
						),
						$('<div class="row">')
						.append
						(	$('<div class="label">').text('Color'),
							$('<div class="input">').append
							(
								$('<fieldset name="color">').colorGroup
								(
									{
										showAll:			true,
									}
								).val(null)
							)
						),
						$('<div class="row complex">')
						.append
						(	$('<div class="label">').text('Description'),
							$('<div class="input">').append
							(
								$('<p name="description" class="field clearable">')
								.paragraph
								(
									{
										title:				'Description',
										placeholder:		'Description',
										trim:				true,
									}
								)
							)
						),
						$('<div class="row">')
						.append
						(	$('<div class="label">').text('Tags'),
							$('<div class="input">').append
							(
								$('<p name="tags" class="field clearable">')
								.paragraph
								(
									{
										title:				'Tags',
										placeholder:		'Tags',
										trim:				true,
										compressWhitespae:	true,
										lowerCase:			true,
									}
								)
							)
						),
						$('<div class="row complex">')
						.append
						(	$('<div class="label">').text('Deprecated'),
							$('<div class="input">').append
							(
								$('<select>').addClass('field falseable').attr('name', 'deprecated').attr('placeholder', 'Deprecated')
								.append($('<option>').attr('value', ''))
								.append($('<option>').attr('value', 'true').text('Yes'))
								.append($('<option>').attr('value', 'false').attr('selected', 'selected').text('No'))
							)
						)
					)
				)
				.on('change input edit', () => widget._go())
				;
			},
			//#endregion
			//#region override(searchPane) _searchPage
			_searchPage:			function(page)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let id:				string	= element.find('[name=id]').val();							if(id			=== String.empty)	id			= null;
				let customerID:		number	= element.find('[name=customerID]').val();					if(customerID	!== null)			customerID	= +customerID;
				let filename:		string	= element.find('[name=filename]').val().toLowerCase();		if(filename		=== String.empty)	filename	= null;
				let color:			number	= element.find('[name=color]').colorGroup('getValue');
				let description:	string	= element.find('[name=description]').val().toLowerCase();	if(description	=== String.empty)	description	= null;
				let tags:			string	= element.find('[name=tags]').val().toLowerCase();			if(tags			=== String.empty)	tags		= null;
				let deprecated:		boolean	= element.find('[name=deprecated]').val();

				if(id != null)
				{
					if(id.startsWith('http://'))
						id = id.substr(id.indexOf('/', 7) + 1);

					if(id[id.length - 4] === '.')
						id = id.substr(0, id.length - 4);
					if(id[id.length - 5] === '.')
						id = id.substr(0, id.length - 5);
				}

				return Images.Service.search
				(
					id,
					customerID,
					filename,
					color,
					description,
					tags,
					deprecated,
					widget.itemsPerPage,
					page * widget.itemsPerPage
				);
			},
			//#endregion
			//#region override(searchPane) _renderMatches
			_renderMatches:					function(matches: Search.ImageSearchResult)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let results	= $();

				_.each
				(	matches.Images,
					function(image)
					{
						let w	= image.Width;
						let h	= image.Height;

						if(w > 200 || h > 200)
						{
							if(w > h)	{ h = h/w * 200; w = 200; }
							else		{ w = w/h * 200; h = 200; }
						}

						results = results
						.add
						(	$('<div class="match">')
							.append
							(	$('<div class="side">')
								.append
								(	$('<div class="image">')
									.append
									(	$('<img>').attr('src', image.URL()).css({ width: w, height: h })
										.on('click', () => widget._editImage(image.ID, image.CustomerID))
									)
								),
								$('<div class="column">')
								.append
								(	$('<div class="row">')
									.append
									(	$('<div>').text('Identifier'),
										$('<div>').text(image.ID)
									),
									$('<div class="row">')
									.append
									(	$('<div>').text('Customer'),
										$('<div>').text(Customers.get(image.CustomerID))
									),
									$('<div class="row">')
									.append
									(	$('<div>').text('File Name'),
										$('<div>').text(image.Filename)
									),
									$('<div class="row">')
									.append
									(	$('<div>').text('Color'),
										$('<div>').colorGroup({ displayOnly: true }).val(image.Color)
									),
									$('<div class="row">')
									.append
									(	$('<div>').text('Description'),
										$('<div>').text(image.Description)
									),
									$('<div class="row">')
									.append
									(	$('<div>').text('Tags'),
										$('<div>').text(image.Tags ? image.Tags.join(' ') : String.empty)
									),
									$('<div class="row">')
									.append
									(	$('<div>').text('Deprecated'),
										$('<div>').toggleClass('isDeprecated', image.Deprecated).text(image.Deprecated ? 'Yes' : 'No')
									),
									$('<div class="row">')
									.append
									(	$('<div>').text('Dimensions'),
										$('<div>').text(image.Width + ' x ' + image.Height)
									),
									$('<div class="control">')
									.append
									(	$('<button>')
										.button
										(
											{
												label:	'Edit Metadata',
												icons:	{ primary: 'ui-icon-pencil' },
											}
										)
										.on('click', () => widget._editImage(image.ID, image.CustomerID))
									)
								)
							)
						);
					}
				);

				return results;
			},
			//#endregion
			//#region _editImage
			_editImage:					function(imageID, customerID)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				if (widget._preparingEdit)	// prevents double-click from opening two copies while the API call is busy
					return;
				widget._preparingEdit = true;	

				Images.Service.get(imageID, customerID)
				.done
				(	function(image)
					{
						Dialogs.pane
						(
							{
								pane:	$.eliza.imagePane().element,
								value:	image,
								width:	640,
								height:	520,
							}
						)
						.done
						(	function()
							{
								widget._search();
							}
						);
					}
				)
				.always(() => widget._preparingEdit = false);
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:	function()
			{
				return 'Search Images';
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	imageSearchPane(options?: Widget.ImageSearchPane.Options, element?: JQuery): Widget.ImageSearchPane.Widget;
}

interface JQuery
{
	imageSearchPane(...args: any[]):		any;
}

