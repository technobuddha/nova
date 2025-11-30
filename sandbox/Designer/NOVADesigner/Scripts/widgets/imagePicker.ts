
namespace Widget.ImagePicker
{
/**
	ImagePicker widget lets users select a single image found in the Image Library.
	* Requires a single customer. If the App is contained in a Customer record, that is used. 
	  If not, the Customer dropdown is available and requires a setting.
	* Offers search tools to limit the images returned.
	* Offers an image gallery. Users select an image there. Only one selection allowed.
	* Image gallery is pagable.
*/
	export interface Options
	{
		itemsPerPage: number;
		applicationID: number;
	}

	export interface Widget extends JQueryUI.WidgetInstance
	{
		options:							Options;

		_currentPage:						number;	// starting at 0
		_totalPages:						number;
		_colors:							Array<string>;	// used by the cssPicker. First item should represent "no selection". The rest must map their index to the Image.color value minus 1. They are all css names.
		_searchTimer:						number;
		_fixedCustomerID:					number;	// when not 0, this is the only customerid available. It is adapted from the current applicationID

		_selectedIdentifier:				string; // the data identifying the selected item. It is a match to the Image.Identifier field.
		_selectedUrl:						string;	// the URL containing the Image.Identifier
		_lastSetIdentifier:					string;
		_lastSetUrl:						string;
		_destroyed:							boolean;

		setValue:							(url: string) => void;
		getValue:							() => string;	// gets a URL to the image
		val:								() => any;
		_createSearch:						() => void;
		_createGallery:						() => void;
		_createSelectionInfo:				() => void;
		_go:								() => void;
		_search:							(reset?: boolean) => void;
		_searchPage:						(page: number) => JQueryPromise<Search.SearchResult>;
		_renderMatches:						(matches: Search.SearchResult) => JQuery;
		_select:							(data: Images.Image, container: JQuery) => void;
		_setSelectionInfo:					(data: Images.Image) => void;
		_unselect:							()=>void;
		_getCustomerID:						()=> number;
	}

	export const firstPage = 'first';
	export const lastPage = 'last';
	export const previousPage = 'prev';
	export const nextPage = 'next';

	$.widget
	(	'eliza.imagePicker',
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				itemsPerPage: 8,
				applicationID: 0
			},
			//#endregion

			//#region _create
			_create:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;
				widget._destroyed = false;

				widget._super();

				if (!options.applicationID)
					throw new Error();
				
					widget._currentPage = 0;
					widget._totalPages = 0;
					widget._selectedIdentifier = null;
					widget._selectedUrl = null;
					widget._searchTimer = null;
					widget._fixedCustomerID = 0;

					// color names: first in "no selection". The rest are class names whose array index is Image.color's value + 1.
					// Color class names are in .imagePicker .colors [names]
					widget._colors = [
						'none',	// no selection
						'red',		// value = 0
						'orange',	// value = 1
						'yellow',	// value = 2
						'green',	// value = 3
						'teal',		// value = 4
						'blue',		// value = 5
						'purple',	// value = 6
						'fuschia',	// value = 7
						'white',	// value = 8
						'gray',		// value = 9
						'black',	// value = 10
						'brown'		// value = 11
					];

					element
					.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
					.addClass('imagePicker');

					widget._createSearch();
					widget._createGallery();
					widget._createSelectionInfo();

				Customers.Service.getCustomerIdForApplication(options.applicationID)
				.done(function(customerID)
				{
					if (!widget._destroyed)
					{
						widget._fixedCustomerID = customerID;	// if 0, the app doesn't have a customer.
						element.find('[name=customerID]').toggle(customerID === 0).dropdown('option', 'readonly', customerID !== 0);
						widget._search();
					}
				})
				.fail(function()
				{
					if (!widget._destroyed)
						widget._search();
				});

			},
			//#endregion
			_destroy:	function()
			{
				let widget	= <Widget>this;
				if (widget._searchTimer)	
					window.clearTimeout(widget._searchTimer);
				widget._super();
				widget._destroyed = true;
			},

			//#region _createSearch
			_createSearch:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				element
				.append(
					$('<div>').addClass('searchContainer')
					.append($('<div name=customerID>').dropdown({
						title:				'Customer',
						placeholder:		'Customer',
						choices:			Customers.select,
						sortBy:				'text',
						tabAfterClickToClose:	false,
						readonly:			true,	// will be set to false if it is to be used. Avoids focus popping up the field too early
					}).on('update', ()=> widget._unselect()))
					.append($('<div class="input">')
						.append(
							$('<p name="matchToAnyText" class="field clearable">')
							.paragraph
							(
								{
									title:				'Match to any field',
									placeholder:		'Match to any field',
									trim:				true,
								}
							)
							.on('edit', ()=> widget._go())
						))
					.append(
						$('<span>').addClass('colors').attr('title', 'Select a color').append( 
							$('<div name=color>').cssPicker({
								choices: widget._colors,
								pickMenuClass: 'pickMenu cssPickerMenu imagePicker colors',
								tabAfterClickToClose: false
							})
						)
					)
					.on('update', ()=> widget._search(true))

				);
				element.find('[name=color]').cssPicker('setValue', widget._colors[0]);
			},
			//#endregion

			//#region _createGallery
			_createGallery:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				element
				.append($('<div>').addClass('galleryContainer')
					.append($('<div>').addClass('gallery'))
					.append($('<div>').addClass('pagerContainer').pager({
						pageSize: options.itemsPerPage,
						noPageMsg: 'No images found'
					}).on('pagechanged', function(evt, action, page)
						{
							widget._currentPage = page;
							widget._search();
						}))
				);
			},
			//#endregion
			//#region _createSelectionInfo
			_createSelectionInfo:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				element
				.append($('<div>').addClass('selectionInfoContainer').hide());
			},
			//#endregion

			//#region _go
			_go:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if (widget._searchTimer)	
					window.clearTimeout(widget._searchTimer);
				widget._searchTimer = Delay(function() { widget._search(true); }, 3000);
			},
			//#endregion
			//#region _search
			_search:						function(reset?: boolean)
			{
				let widget	= <Widget>this;
				if (widget._destroyed)	// can be called async after dialog is destroyed
					return;
				let element	= widget.element;
				let options = widget.options;

				if(widget._searchTimer)	
					window.clearTimeout(widget._searchTimer);
				widget._searchTimer	= null;
				if (reset)
				{
					widget._currentPage = 0;
					element.find('.pager').pager('setValue', 0);
				}

				widget._searchPage(widget._currentPage)
				.done
				(	function(matches)
					{
						if (!widget._destroyed)	// it is possible for the user to close the dialog before this executes
						{
							widget._totalPages		= Math.ceil(matches.Total / options.itemsPerPage);
							widget._currentPage	= Math.floor(matches.Skip / options.itemsPerPage);
							
							widget._renderMatches(matches);
							element.find('.pager').pager('option', 'totalPages', widget._totalPages);
						}
					}
				);
			},
			//#endregion
			//#region override(searchPane) _searchPage
			_searchPage:			function(page)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				let customerID:		number	= widget._getCustomerID();
				if (_.isNil(customerID))
					return $.Deferred<Search.ImageSearchResult>(function(defer)
					{
						defer.resolve(<Search.ImageSearchResult>{ Images: [] })
					}).promise();

				let matchToAnyText:	string	= element.find('[name=matchToAnyText]').val().toLowerCase();
				let colorText:		string	= element.find('[name=color]').cssPicker('getValue');
				let color: number = colorText == widget._colors[0] ? null : widget._colors.indexOf(colorText) - 1;


				return Images.Service.pickerSearch
				(
					customerID,
					matchToAnyText,
					color,
					options.itemsPerPage,
					page * options.itemsPerPage
				);
			},
			//#endregion

			//#region override(searchPane) _renderMatches
			_renderMatches:					function(matches: Search.ImageSearchResult)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let gallery = element.find('.gallery').empty().scrollTop(0);

				_.each
				(	matches.Images,
					function(image)
					{
						if (!widget._selectedIdentifier && widget._lastSetIdentifier === image.ID)
						{
							// recover to original if the customer was changed and changed back
							widget._selectedIdentifier = image.ID;
							widget._selectedUrl = image.URL();
						}
						let w	= image.Width;
						let h	= image.Height;

						if(w > 200 || h > 200)
						{
							if(w > h)	{ h = h/w * 200; w = 200; }
							else		{ w = w/h * 200; h = 200; }
						}

						gallery.append($('<div>').addClass('imageContainer')
							.append($('<div>').addClass('image')
								.append
								(	$('<img>').toggleClass('selected', image.ID === widget._selectedIdentifier).attr('src', image.URL()).css({ width: w, height: h })
									.on('click', (evt) => widget._select(image, $(evt.target)))
									
								))
							.append($('<div>').addClass('infoContainer')
								.append
								(	
									$('<div>').addClass('row').text(image.Width + ' x ' + image.Height)
								)
							)
						);
						// while the selection info may not appear immediately, it will recover once the image is found
						if (image.ID === widget._selectedIdentifier)
							widget._setSelectionInfo(image);
					}
				);

			},
			//#endregion
			//#region _select
			_select:					function(data: Images.Image, container: JQuery)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				if (!data || data.ID !== widget._selectedIdentifier)
				{
					element.find('.selected').removeClass('selected');

					if (container[0].tagName !== 'IMG')
						container = container.find('img');
					if (data)
					{
						container.addClass('selected');
						widget._selectedIdentifier = data.ID;
						widget._selectedUrl = data.URL();
						element.trigger('selected', data.ID);
					}
					else
					{
						widget._selectedIdentifier = null;
						widget._selectedUrl = null;
						element.trigger('selected', null);
					}
					widget._setSelectionInfo(data);
				}
			},
			//#endregion
			_unselect:						function()
			{
				let widget	= <Widget>this;
				widget._selectedIdentifier = null;
				widget._selectedUrl = null;
				widget._setSelectionInfo(null);
				widget.element.trigger('selected', null);
			},

			//#region _setSelectionInfo
			_setSelectionInfo:					function(data: Images.Image)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let info = element.find('.selectionInfoContainer').empty();
				if (!_.isNil(data) || !_.isNil(widget._lastSetUrl))
					info.css('display', '');
				else
					info.hide();
				let w	= data ? data.Width : 32;
				let h	= data ? data.Height : 32	;

				if(w > 32 || h > 32)
				{
					if(w > h)	{ h = h/w * 32; w = 32; }
					else		{ w = w/h * 32; h = 32; }
				}

				if (data)
				{
					info.append(
						$('<img>').attr('src', data.URL()).css({ width: w, height: h })
					);
					info.append($('<div>').addClass('details')
						.append($('<span>').text('"' + data.Description + '"'))
						.append($('<span>').text(data.Width + ' x ' + data.Height))
						.append($('<br>'))
						.append($('<span>').text('Filename: ' + data.Filename))
						.append($('<span>').text('Identifier: ' + data.ID))
						);
				}
				else if (widget._lastSetUrl)
				{
					info.append(
						$('<img>').attr('src', widget._lastSetUrl).css({ width: w, height: h })
					);
					info.append($('<div>').addClass('details')
						.append($('<span>').text('Identifier: ' + widget._lastSetIdentifier))
						.append($('<br>'))
						.append($('<span>').css('font-style', 'italic').text('The selected image is not found amongst the current Customer\'s images.'))
						);
				}
			},
			//#endregion

			//#region setValue
			setValue:					function(url)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				widget._selectedUrl = url;
				widget._lastSetUrl = url;
				let needUpdate = true;
				if (url)
				{
					let id = widget._selectedIdentifier = widget._lastSetIdentifier = Images.URLtoID(url);

					if (id)
					{
						let customerID = widget._getCustomerID();
						Images.Service.get(id, customerID)
						.done(function(image: Images.Image)
							{
								if (!widget._destroyed && image.ID)	// if get didn't find anything, it returns Image with ID=null
								{
									needUpdate = false;
									widget._setSelectionInfo(image);
									element.trigger('selected', image);
								}
							});
					}
				}
				if (needUpdate)
					widget._setSelectionInfo(null);
				widget._go();
			},
			//#endregion
			//#region getValue
			getValue:					function()
			{
				let widget	= <Widget>this;
				return widget._selectedUrl;
			},
			//#endregion
			//#region val
			val:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(arguments.length > 0)
				{
					widget.setValue(arguments[0]);
					return element;
				}
				else
				{
					return widget.getValue();
				}
			},
			//#endregion
			_getCustomerID:						function()
			{
				let widget	= <Widget>this;
				return widget._fixedCustomerID == 0 ? widget.element.find('[name=customerID]').val() : widget._fixedCustomerID;
			}
		}
	);
}
interface JQueryElizaNamespace
{
	imagePicker: JQueryUI.Widget;
}

interface JQuery
{
	imagePicker(...args: any[]):		any;
}
