/* eslint no-var:0 */
/* eslint no-undef:0 */
/* eslint eqeqeq:0 */
/* eslint no-alert:0 */
/* eslint no-use-before-define:0 */
/* eslint no-unused-expressions:0 */
/**
 * @license Copyright (c) 2003-2016, CKSource - Frederico Knabben. All rights reserved.
 * For licensing, see LICENSE.md or http://ckeditor.com/license
 */

/**
 * Eliza Image Library Plugin for CKEditor adapted from the native "image" plugin included with CKEditor.

 *   A CKEditor widget that injects the URL of a NOVA Image Library into an <img> tag.
 *   The HTML of the widget is:
 *      <img src="url" alt="alt text" widget="###" height="###" ></img>
 *
 *   There are no areas within this tag that CKEditor can edit itself. 

 *   A CKEditor dialog is used to select the image, and set Alt text, width and height.
 *   The initial value can be be started through a button on the toolbar.
 *   The value can be changed by double-clicking or selecting Edit in the context menu to open that CKEditor dialog.
 *   The dialog will use the same imageSearchPane widget used in the primary Image Library UI,
 *   because it supplies a search and selection UI.
 * 
 *   Editor object must have these properties:
 *     PageState - The Application specific PageState.

 *   Changes from the original "image" plug in:
 *     Name of plugin: "elizaimagelibrary".
 *     Dialog replaces the visible URL textbox with the imageSearchPane widget.
 *     The textbox is still there, but hidden and updated by selections made on imageSearchPane.
 */

var elizaImageLibraryNextDlgId = 0;

( function() {
	var imageLibraryDialog = function( editor, dialogType ) {
			var contentId = 'elizaImageLinkDlg' + editor.pageState().applicationId + '_' + elizaImageLibraryNextDlgId++;
			// Load image preview.
			editor.config.image_previewText = '&nbsp;';
			var IMAGE = 1,
				LINK = 2,
				PREVIEW = 4,
				CLEANUP = 8,
				regexGetSize = /^\s*(\d+)((px)|\%)?\s*$/i,
				regexGetSizeOrEmpty = /(^\s*(\d+)((px)|\%)?\s*$)|^$/i,
				pxLengthRegex = /^\d+px$/;
			var imageLoadError = false;	// when true, the URL to the image failed to return an image
				function ChangeImage(dialog) 
				{
					let urlElement = dialog.getContentElement('info', 'txtUrl');
					let url = urlElement.getValue();
					let body = $('<div id="selectFromLibrary">').imagePicker({
						applicationID: editor.pageState().applicationId
						}).on('selected', function(evt, data)
						{
							$('#OK_ImagePickerDialog').button(!_.isNil(data) ? 'enable': 'disable');
						});
					body.imagePicker('setValue', url);
					Dialogs.action
					(
						{
							title:		'Select an image',
							message:	body,
							width:		1000,
							maxHeight:  1000,
							buttons:
							[
								{
									action:		'ok',
									id:			'OK_ImagePickerDialog',
									text:		'OK',
									icons:		{ primary: 'ui-icon-check' },
									disabled:	true
								}
							]
						}
					)
					.done
					(	function(action, d)
						{
							url	= body.imagePicker('getValue');
						// convert to a url and assign to the txtUrl field
							urlElement.setValue(url);
							IsValidUrl(dialog);	// should always remove the error message
						}
					);
				}
				/**
				 * When opening this dialog, if the url exists but is not valid,
				 * try to find a match. It opens a dialog while that happens.
				 * The dialog will either reveal a list of matching customers
				 * or will just close automatically because there was no match.
				 * @param {} containingDialog 
				 * @param {} url 
				 * @returns {} 
				 */
				function ResolveExternalUrl(containingDialog)
				{
					let self = null;	// will get the dialog reference created by Dialogs.action.
					function ImagesToContent(images)
					{
						let imagesGroup = $('<div>');
						imagesGroup.append($('<div>').text('Matching images were found for these customers. Select a customer:'));
						for (let i = 0; i < images.length; i++)
						{
							imagesGroup.append(
								$('<div>').addClass('row').append(
									$(`<input type="radio" id="resolveExternalUrlCustomerId${i}" name="resolveExternalUrlCustomerId" value="${i}" />`),
									$(`<label for="resolveExternalUrlCustomerId${i}">`).text(Customers.get(images[i].CustomerID)),
									$('<br>'))
								);
						}
						imagesGroup.append(
							$('<div>').addClass('row').append(
								$('<input type="radio" id="resolveExternalUrlCustomerIdNone" name="resolveExternalUrlCustomerId" value="" />'),
								$('<label for="resolveExternalUrlCustomerIdNone">').text('None of the above'),
								$('<br>'))
							);
						imagesGroup.find('input[type=radio]').each
						(	function()
							{
								$(self).on('click', function() { $('#resolveExternalUrlOK').button('option', 'disabled', false); } );
							}
						);

						return imagesGroup;
					}

					function ForceCancel()
					{
						$(self).closest('.ui-dialog').find('button[action=cancel]').trigger('click');
					}


					let imagesReturnedFromServer = null;
					let urlElement = containingDialog.getContentElement('info', 'txtUrl');
					let url = urlElement.getValue();

					let body = $('<div>');
					let searching = $('<span>').text('Searching the image library for the same image...');
//					let notfound = $('<span>').hide().text('No matches found.');

					body.append(searching);
//					body.append(notfound);

					Dialogs.action({
						title: 'Checking for matching image',
						message:	body,
						buttons:    [
							{
								action:		'ok',
								id:			'resolveExternalUrlOK',
								text:		'OK',
								icons:		{ primary: 'ui-icon-check' },
								disabled:	true
							}
						],
						open:	function()
						{
							self = this;
							Images.Service.CheckImageUrlAgainstLibrary(url)
							.done(function(images) 
							{
								if (imageLoadError)	// may have happened while work was being done
									ForceCancel();

								imagesReturnedFromServer = images;
								searching.hide();
								if (images.length)
								{
									Customers.Service.getCustomerIdForApplication(editor.pageState().applicationId)
									.done(function(customerID)
									{
										if (customerID === 0)
											body.append(ImagesToContent(images));
										else
										{
											for (let i = 0; i < images.length; i++)
											{
												if (images[i].CustomerID === customerID)
												{
													body.append($('<div>')
														.text('The URL has been replaced by the same image in the Image Library. The error is fixed.'));
													//body.append( // delivers the data to the dialog's done function
													//	$(`<input type="radio" id="resolveExternalUrlCustomerId${i}" name="resolveExternalUrlCustomerId" value="${i}" />`).hide());
													$('#resolveExternalUrlOK').button('option', 'disabled', false);
													$(self).closest('.ui-dialog').find('button[action=cancel]').button('option', 'disabled', true);
							
													let image = new Images.Image(images[i]);
													urlElement.setValue(image.URL());
													IsValidUrl(containingDialog);

													// the done function will always get a checkedValue of null when this is executed
													// allowing the above code to be applied first.
													return;
												}
											}
											ForceCancel();
										}
									})
									.fail(function()
									{
										// due to an invalid URL. Use this to establish an error message
										IsValidUrl(containingDialog);
										ForceCancel();
									});

								}
								else
								{
									Widget.UploadImageByUrlPane.UploadImageByUrlDialog(url, editor.pageState().applicationId)
										.done(function(imageData)
										{
											urlElement.setValue(imageData.URL());
											IsValidUrl(containingDialog);
											ForceCancel();
										})
										.fail(function()
										{
											ForceCancel();
										});

//									notfound.show();
								}
							})
							.fail(function () {
								ForceCancel();
							});
						}
					})
					.done(function(action, thisDialog) {
						let checkedValue = thisDialog.find('[name=resolveExternalUrlCustomerId]:checked').val();
						if (!Object.isNullUndefinedOrEmpty(checkedValue))
						{
							let image = new Images.Image(imagesReturnedFromServer[parseInt(checkedValue)]);
							urlElement.setValue(image.URL());
							IsValidUrl(containingDialog);
						}
					});
				}
				function IsValidUrl(dialog)
				{
					let urlElement = dialog.getContentElement('info', 'txtUrl');
					let browseElement = dialog.getContentElement('info', 'browse').getElement().getFirst();
					let cannotAccessUrl = dialog.getContentElement( 'info', 'cannotAccessUrlText' ).getElement().getParent().getParent();
					let unsupportedUrlText = dialog.getContentElement( 'info', 'unsupportedUrlText' ).getElement().getParent().getParent();
					let url = urlElement.getValue();
					cannotAccessUrl.hide();
					unsupportedUrlText.hide();
					browseElement.removeStyle('color');

					if (imageLoadError)
					{
						cannotAccessUrl.show();
						browseElement.setStyle('color', 'red');
					}
					else
					{
						if (Images.IsValidImageUrl(url))
							return true;
						unsupportedUrlText.show();
						browseElement.setStyle('color', 'red');
						
					}
					return false;
				}

				var onSizeChange = function() {
					var value = this.getValue(),
						// This = input element.
						dialog = this.getDialog(),
						aMatch = value.match( regexGetSize ); // Check value
					if ( aMatch ) {
						if ( aMatch[ 2 ] == '%' ) // % is allowed - > unlock ratio.
						switchLockRatio( dialog, false ); // Unlock.
						value = aMatch[ 1 ];
					}

					// Only if ratio is locked
					if ( dialog.lockRatio ) {
						var oImageOriginal = dialog.originalElement;
						if ( oImageOriginal.getCustomData( 'isReady' ) == 'true' ) {
							if ( this.id === 'txtHeight' ) {
								if ( value && value !== '0' )
									value = Math.round( oImageOriginal.$.width * ( value / oImageOriginal.$.height ) );
								if ( !isNaN( value ) )
									dialog.setValueOf( 'info', 'txtWidth', value );
							}
							// this.id = txtWidth.
							else {
								if ( value && value !== '0' )
									value = Math.round( oImageOriginal.$.height * ( value / oImageOriginal.$.width ) );
								if ( !isNaN( value ) )
									dialog.setValueOf( 'info', 'txtHeight', value );
							}
						}
					}
					updatePreview( dialog );
				};

			var updatePreview = function( dialog ) {
					//Don't load before onShow.
					if ( !dialog.originalElement || !dialog.preview )
						return 1;

					// Read attributes and update imagePreview;
					dialog.commitContent( PREVIEW, dialog.preview );
					return 0;
				};

			// Custom commit dialog logic, where we're intended to give inline style
			// field (txtdlgGenStyle) higher priority to avoid overwriting styles contribute
			// by other fields.
			function commitContent() {
				var args = arguments;
				var inlineStyleField = this.getContentElement( 'advanced', 'txtdlgGenStyle' );
				inlineStyleField && inlineStyleField.commit.apply( inlineStyleField, args );

				this.foreach( function( widget ) {
					if ( widget.commit && widget.id !== 'txtdlgGenStyle' )
						widget.commit.apply( widget, args );
				} );
			}

			// Avoid recursions.
			var incommit;

			// Synchronous field values to other impacted fields is required, e.g. border
			// size change should alter inline-style text as well.
			function commitInternally( targetFields ) {
				if ( incommit )
					return;

				incommit = 1;

				var dialog = this.getDialog(),
					element = dialog.imageElement;
				if ( element ) {
					// Commit this field and broadcast to target fields.
					this.commit( IMAGE, element );

					targetFields = [].concat( targetFields );
					var length = targetFields.length,
						field;
					for ( var i = 0; i < length; i++ ) {
						field = dialog.getContentElement.apply( dialog, targetFields[ i ].split( ':' ) );
						// May cause recursion.
						field && field.setup( IMAGE, element );
					}
				}

				incommit = 0;
			}

			var switchLockRatio = function( dialog, value ) {
					if ( !dialog.getContentElement( 'info', 'ratioLock' ) )
						return null;

					var oImageOriginal = dialog.originalElement;

					// Dialog may already closed. (#5505)
					if ( !oImageOriginal )
						return null;

					// Check image ratio and original image ratio, but respecting user's preference.
					if ( value === 'check' ) {
						if ( !dialog.userlockRatio && oImageOriginal.getCustomData( 'isReady' ) === 'true' ) {
							var width = dialog.getValueOf( 'info', 'txtWidth' ),
								height = dialog.getValueOf( 'info', 'txtHeight' ),
								originalRatio = oImageOriginal.$.width * 1000 / oImageOriginal.$.height,
								thisRatio = width * 1000 / height;
							dialog.lockRatio = false; // Default: unlock ratio

							if ( !width && !height )
								dialog.lockRatio = true;
							else if ( !isNaN( originalRatio ) && !isNaN( thisRatio ) ) {
								if ( Math.round( originalRatio ) == Math.round( thisRatio ) )
									dialog.lockRatio = true;
							}
						}
					} else if ( value !== undefined )
						dialog.lockRatio = value;
					else {
						dialog.userlockRatio = 1;
						dialog.lockRatio = !dialog.lockRatio;
					}

					var ratioButton = CKEDITOR.document.getById( btnLockSizesId );
					if ( dialog.lockRatio )
						ratioButton.removeClass( 'cke_btn_unlocked' );
					else
						ratioButton.addClass( 'cke_btn_unlocked' );

					ratioButton.setAttribute( 'aria-checked', dialog.lockRatio );

					// Ratio button hc presentation - WHITE SQUARE / BLACK SQUARE
					if ( CKEDITOR.env.hc ) {
						var icon = ratioButton.getChild( 0 );
						icon.setHtml( dialog.lockRatio ? CKEDITOR.env.ie ? '\u25A0' : '\u25A3' : CKEDITOR.env.ie ? '\u25A1' : '\u25A2' );
					}

					return dialog.lockRatio;
				};

			var resetSize = function( dialog, emptyValues ) {
					var oImageOriginal = dialog.originalElement,
						ready = oImageOriginal.getCustomData( 'isReady' ) === 'true';

					if ( ready ) {
						var widthField = dialog.getContentElement( 'info', 'txtWidth' ),
							heightField = dialog.getContentElement( 'info', 'txtHeight' ),
							widthValue, heightValue;

						if ( emptyValues ) {
							widthValue = 0;
							heightValue = 0;
						} else {
							widthValue = oImageOriginal.$.width;
							heightValue = oImageOriginal.$.height;
						}

						widthField && widthField.setValue( widthValue );
						heightField && heightField.setValue( heightValue );
					}
					updatePreview( dialog );
				};

			var setupDimension = function( type, element ) {
					if ( type != IMAGE )
						return;

					function checkDimension( size, defaultValue ) {
						var aMatch = size.match( regexGetSize );
						if ( aMatch ) {
							// % is allowed.
							if ( aMatch[ 2 ] == '%' ) {
								aMatch[ 1 ] += '%';
								switchLockRatio( dialog, false ); // Unlock ratio
							}
							return aMatch[ 1 ];
						}
						return defaultValue;
					}

					var dialog = this.getDialog(),
						value = '',
						dimension = this.id === 'txtWidth' ? 'width' : 'height',
						size = element.getAttribute( dimension );

					if ( size )
						value = checkDimension( size, value );
					value = checkDimension( element.getStyle( dimension ), value );

					this.setValue( value );
				};

			var previewPreloader;

			var onImgLoadEvent = function() {
					// Image is ready.
					imageLoadError = false;
					var original = this.originalElement,
						loader = CKEDITOR.document.getById( imagePreviewLoaderId );

					original.setCustomData( 'isReady', 'true' );
					original.removeListener( 'load', onImgLoadEvent );
					original.removeListener( 'error', onImgLoadErrorEvent );
					original.removeListener( 'abort', onImgLoadErrorEvent );

					// Hide loader.
					if ( loader )
						loader.setStyle( 'display', 'none' );

					// New image -> new dimensions
					if ( !this.dontResetSize ) {
						resetSize( this, editor.config.image_prefillDimensions === false );
					}

					if ( this.firstLoad ) {
						CKEDITOR.tools.setTimeout( function() {
							switchLockRatio( this, 'check' );
						}, 0, this );
					}

					this.firstLoad = false;
					this.dontResetSize = false;

					// Possible fix for #12818.
					updatePreview( this );
				};

			var onImgLoadErrorEvent = function() {
					// Error. Image is not loaded.
					imageLoadError = true;
					var original = this.originalElement,
						loader = CKEDITOR.document.getById( imagePreviewLoaderId );

					original.removeListener( 'load', onImgLoadEvent );
					original.removeListener( 'error', onImgLoadErrorEvent );
					original.removeListener( 'abort', onImgLoadErrorEvent );

					// Set Error image.
					var noimage = CKEDITOR.getUrl( CKEDITOR.plugins.get( 'image' ).path + 'images/noimage.png' );

					if ( this.preview )
						this.preview.setAttribute( 'src', noimage );

					// Hide loader.
					if ( loader )
						loader.setStyle( 'display', 'none' );

					switchLockRatio( this, false ); // Unlock.
					IsValidUrl(this);	// refresh the error message
				};

			var numbering = function( id ) {
					return CKEDITOR.tools.getNextId() + '_' + id;
				},
				btnLockSizesId = numbering( 'btnLockSizes' ),
				btnResetSizeId = numbering( 'btnResetSize' ),
				imagePreviewLoaderId = numbering( 'ImagePreviewLoader' ),
				previewContainerId = numbering( 'libraryImagePreviewBox' ),
				previewLinkId = numbering( 'previewLink' ),
				previewImageId = numbering( 'previewImage' );

			return {
				title: editor.lang.elizaimagelibrary[ dialogType === 'image' ? 'title' : 'titleButton' ],
				minWidth: 1000,
				minHeight: 360,
				onShow: function() {
					var self = this;
					var doc = this._.element.getDocument();
					this.imageElement = false;
					this.linkElement = false;
					imageLoadError = false;

					// Default: create a new element.
					this.imageEditMode = false;
					this.linkEditMode = false;

					this.lockRatio = true;
					this.userlockRatio = 0;
					this.dontResetSize = false;
					this.firstLoad = true;
					this.addLink = false;

					var // editor = this.getParentEditor(),
						sel = editor.getSelection(),
						element = sel && sel.getSelectedElement(),
						link = element && editor.elementPath( element ).contains( 'a', 1 ),
						loader = CKEDITOR.document.getById( imagePreviewLoaderId );

					// Hide loader.
					if ( loader )
						loader.setStyle( 'display', 'none' );

				// the URL field will be disabled
					this.getContentElement('info', 'txtUrl').disable();

					// Create the preview before setup the dialog contents.
					previewPreloader = new CKEDITOR.dom.element( 'img', editor.document );
					this.preview = CKEDITOR.document.getById( previewImageId );
/*
					this.preview.on( 'click', function( evt ) {
												ChangeImage(this);
												evt.data && evt.data.preventDefault();
											}, this );
*/
					// Copy of the image
					this.originalElement = editor.document.createElement( 'img' );
					this.originalElement.setAttribute( 'alt', '' );
					this.originalElement.setCustomData( 'isReady', 'false' );

					if ( link ) {
						this.linkElement = link;
						this.linkEditMode = true;

						// If there is an existing link, by default keep it (true).
						// It will be removed if certain conditions are met and Link tab is enabled. (#13351)
						this.addLink = true;

						// Look for Image element.
						var linkChildren = link.getChildren();
						if ( linkChildren.count() === 1 ) {
							var childTag = linkChildren.getItem( 0 );

							if ( childTag.type === CKEDITOR.NODE_ELEMENT ) {
								if ( childTag.is( 'img' ) || childTag.is( 'input' ) ) {
									this.imageElement = linkChildren.getItem( 0 );
									if ( this.imageElement.is( 'img' ) )
										this.imageEditMode = 'img';
									else if ( this.imageElement.is( 'input' ) )
										this.imageEditMode = 'input';
								}
							}
						}
						// Fill out all fields.
						if ( dialogType === 'image' )
							this.setupContent( LINK, link );
					}

					// Edit given image element instead the one from selection.
					if ( this.customImageElement ) {
						this.imageEditMode = 'img';
						this.imageElement = this.customImageElement;
						delete this.customImageElement;
					}
					else if ( element && element.getName() === 'img' && !element.data( 'cke-realelement' ) ||
						element && element.getName() === 'input' && element.getAttribute( 'type' ) === 'image' ) {
						this.imageEditMode = element.getName();
						this.imageElement = element;
					}

					if ( this.imageEditMode ) {
						// Use the original element as a buffer from  since we don't want
						// temporary changes to be committed, e.g. if the dialog is canceled.
						this.cleanImageElement = this.imageElement;
						this.imageElement = this.cleanImageElement.clone( true, true );

						// Fill out all fields.
						this.setupContent( IMAGE, this.imageElement );
					}

					// Refresh LockRatio button
					switchLockRatio( this, true );

					// Dont show preview if no URL given.
					if (!CKEDITOR.tools.trim(this.getValueOf('info', 'txtUrl')))
					{
						this.preview.removeAttribute('src');
						this.preview.setStyle('display', 'none');
						ChangeImage(this);
					}
					else
					{
						Delay(function()
							{
						// give it time to load the image and set the imageLoadError flag
								if (!IsValidUrl(self))
									if (!imageLoadError)
										ResolveExternalUrl(self);
							},
							250);
					}

					let errorFixBtn = doc.getById(`ERRORFIXBUTTON_${contentId}`);
					errorFixBtn.on('click',
						function(evt)
						{
							evt.stop();
							evt.data && evt.data.preventDefault();
							ResolveExternalUrl(self);
						});

					//$('#libraryImagePreviewBox').on('click', function(evt){
					//	ChangeImage(this);
					//	evt.data && evt.data.preventDefault();
					//});
					var previewContainer = CKEDITOR.document.getById( previewContainerId );

					previewContainer.on( 'click', function( evt ) {
												evt.stop();
												evt.data && evt.data.preventDefault();
												if (!$('#selectFromLibrary').length)	// prevent a double-click from opening it twice
													ChangeImage(this);
											}, this );


				},
				onOk: function(evt) {
					if (!IsValidUrl(this))
					{
						evt.stop();
						evt.data.hide = false;
						return;
					}

					// Edit existing Image.
					if ( this.imageEditMode ) {
						var imgTagName = this.imageEditMode;

						// Image dialog and Input element.
						if ( dialogType === 'image' && imgTagName === 'input' && confirm( editor.lang.elizaimagelibrary.button2Img ) ) { // jshint ignore:line
							// Replace INPUT-> IMG
							imgTagName = 'img';
							this.imageElement = editor.document.createElement( 'img' );
							this.imageElement.setAttribute( 'alt', '' );
							editor.insertElement( this.imageElement );
						}
						// ImageButton dialog and Image element.
						else if ( dialogType !== 'image' && imgTagName === 'img' && confirm( editor.lang.elizaimagelibrary.img2Button ) ) { // jshint ignore:line
							// Replace IMG -> INPUT
							imgTagName = 'input';
							this.imageElement = editor.document.createElement( 'input' );
							this.imageElement.setAttributes( {
								type: 'image',
								alt: ''
							} );
							editor.insertElement( this.imageElement );
						} else {
							// Restore the original element before all commits.
							this.imageElement = this.cleanImageElement;
							delete this.cleanImageElement;
						}
					}
					// Create a new image.
					else {
						// Image dialog -> create IMG element.
						if ( dialogType === 'image' )
							this.imageElement = editor.document.createElement( 'img' );
						else {
							this.imageElement = editor.document.createElement( 'input' );
							this.imageElement.setAttribute( 'type', 'image' );
						}
						this.imageElement.setAttribute( 'alt', '' );
					}

					// Create a new link.
					if ( !this.linkEditMode )
						this.linkElement = editor.document.createElement( 'a' );

					// Set attributes.
					this.commitContent( IMAGE, this.imageElement );
					this.commitContent( LINK, this.linkElement );

					// Remove empty style attribute.
					if ( !this.imageElement.getAttribute( 'style' ) )
						this.imageElement.removeAttribute( 'style' );

					this.imageElement.removeAttribute('error');

					// Insert a new Image.
					if ( !this.imageEditMode ) {
						if ( this.addLink ) {
							if ( !this.linkEditMode ) {
								// Insert a new link.
								editor.insertElement( this.linkElement );
								this.linkElement.append( this.imageElement, false );
							} else {
								// We already have a link in editor.
								if ( this.linkElement.equals( editor.getSelection().getSelectedElement() ) ) {
									// If the link is selected outside, replace it's content rather than the link itself. ([<a>foo</a>])
									this.linkElement.setHtml( '' );
									this.linkElement.append( this.imageElement, false );
								} else {
									// Only inside of the link is selected, so replace it with image. (<a>[foo]</a>, <a>[f]oo</a>)
									editor.insertElement( this.imageElement );
								}
							}
						} else {
							editor.insertElement( this.imageElement );
						}
					}
					// Image already exists.
					else {
						// Add a new link element.
						if ( !this.linkEditMode && this.addLink ) {
							editor.insertElement( this.linkElement );
							this.imageElement.appendTo( this.linkElement );
						}
						// Remove Link, Image exists.
						else if ( this.linkEditMode && !this.addLink ) {
							editor.getSelection().selectElement( this.linkElement );
							editor.insertElement( this.imageElement );
						}
					}
				},
				onLoad: function() {
					if ( dialogType !== 'image' )
						this.hidePage( 'Link' ); //Hide Link tab.
					var doc = this._.element.getDocument();

					if ( this.getContentElement( 'info', 'ratioLock' ) ) {
						this.addFocusable( doc.getById( btnResetSizeId ), 5 );
						this.addFocusable( doc.getById( btnLockSizesId ), 5 );
					}

					this.commitContent = commitContent;
					IsValidUrl(this);
				},
				onHide: function() {
					if ( this.preview )
						this.commitContent( CLEANUP, this.preview );

					if ( this.originalElement ) {
						this.originalElement.removeListener( 'load', onImgLoadEvent );
						this.originalElement.removeListener( 'error', onImgLoadErrorEvent );
						this.originalElement.removeListener( 'abort', onImgLoadErrorEvent );
						this.originalElement.remove();
						this.originalElement = false; // Dialog is closed.
					}

					delete this.imageElement;
				},
				contents: [ {
					id: 'info',
					label: editor.lang.elizaimagelibrary.infoTab,
//					accessKey: 'I',
					elements: [ {
						type: 'vbox',
						padding: 0,
						children: [ 
//#region preview
						{
							type: 'html',
							id: 'htmlPreview',
							style: 'width:100%',
							html: '<div>' + CKEDITOR.tools.htmlEncode( editor.lang.elizaimagelibrary.preview ) + '<br>' +
								'<div id="' + imagePreviewLoaderId + '" class="ImagePreviewLoader" style="display:none"><div class="loading">&nbsp;</div></div>' +
								'<div class="libraryImagePreviewBox" id="' + previewContainerId + '" ><table><tr><td>' +	//class was ImagePreviewBox
									'<a href="javascript:void(0)" target="_blank" onclick="return false;" id="' + previewLinkId + '">' +
									'<img id="' + previewImageId + '" alt="" /></a>' +
								'</td></tr></table></div></div>'
						},
//#endregion preview							
//#region unsupportedUrl
						{
							type: 'html',
							id: 'unsupportedUrlText',
							html: '<div style="color:red;text-align:center;padding-top:10px;font-weight:bold;">' + editor.lang.elizaimagelibrary.unsupportedUrl + 
								`<span class="cke_dialog_ui_button button_container" id="ERRORFIXBUTTON_${contentId}">${editor.lang.elizaimagelibrary.unsupportedUrlButton}</span>` +								
								'</div>'
						},

//#endregion
//#region cannotAccessUrl
							{
								type: 'html',
								id: 'cannotAccessUrlText',
								html: '<div style="color:red;text-align:center;padding-top:10px;font-weight:bold;">' + editor.lang.elizaimagelibrary.cannotAccessUrl +					
									'</div>'
							},

//#endregion

//#region box around txtUrl and Browse button
						{
							type: 'hbox',
							widths: [ '90%', '110px' ],
							align: 'right',
							children: [ 
//#region txtUrl
							{
								id: 'txtUrl',
								type: 'text',
								label: editor.lang.common.url,
								onChange: function() {
									var dialog = this.getDialog(),
										newUrl = this.getValue();

									// Update original image.
									// Prevent from load before onShow.
									if ( newUrl.length > 0 ) {
										dialog = this.getDialog();
										var original = dialog.originalElement;

										if ( dialog.preview ) {
											dialog.preview.removeStyle( 'display' );
										}

										original.setCustomData( 'isReady', 'false' );
										// Show loader.
										var loader = CKEDITOR.document.getById( imagePreviewLoaderId );
										if ( loader )
											loader.setStyle( 'display', '' );

										original.on( 'load', onImgLoadEvent, dialog );
										original.on( 'error', onImgLoadErrorEvent, dialog );
										original.on( 'abort', onImgLoadErrorEvent, dialog );
										original.setAttribute( 'src', newUrl );

										if ( dialog.preview ) {
											// Query the preloader to figure out the url impacted by based href.
											previewPreloader.setAttribute( 'src', newUrl );
											dialog.preview.setAttribute( 'src', previewPreloader.$.src );
											updatePreview( dialog );
										}
									}
									// Dont show preview if no URL given.
									else if ( dialog.preview ) {
										dialog.preview.removeAttribute( 'src' );
										dialog.preview.setStyle( 'display', 'none' );
									}
								},
								setup: function( type, element ) {
									if ( type == IMAGE ) {
										var url = element.data( 'cke-saved-src' ) || element.getAttribute( 'src' );
										var field = this;

										this.getDialog().dontResetSize = true;

										field.setValue( url ); // And call this.onChange()
										// Manually set the initial value.(#4191)
										field.setInitValue();
										IsValidUrl(this.getDialog());
									}
								},
								commit: function( type, element ) {
									if ( type == IMAGE && ( this.getValue() || this.isChanged() ) ) {
										element.data( 'cke-saved-src', this.getValue() );
										element.setAttribute( 'src', this.getValue() );
									} else if ( type == CLEANUP ) {
										element.setAttribute( 'src', '' ); // If removeAttribute doesn't work.
										element.removeAttribute( 'src' );
									}
								},
								validate: CKEDITOR.dialog.validate.notEmpty( editor.lang.elizaimagelibrary.urlMissing )
							},
//#endregion
//#region browse button
							{
								type: 'button',
								id: 'browse',
								// v-align with the 'txtUrl' field.
								// TODO: We need something better than a fixed size here.
								style: 'display:inline-block;margin-top:14px;',
								align: 'center',
								label: editor.lang.elizaimagelibrary.browse,
								hidden: false,	//!! was true
							//!!	filebrowser: 'info:txtUrl'
								onClick: function() {
									ChangeImage(this.getDialog());
								}

							} 
//#endregion browse button						
							]
						} 
//#endregion box around txtUrl and Browse button
						]
					},
//#region txtAlt textbox
					{
						id: 'txtAlt',
						type: 'text',
						label: editor.lang.elizaimagelibrary.alt,
						accessKey: 'T',
						'default': '',
						onChange: function() {
							updatePreview( this.getDialog() );
						},
						setup: function( type, element ) {
							if ( type == IMAGE )
								this.setValue( element.getAttribute( 'alt' ) );
						},
						commit: function( type, element ) {
							if ( type == IMAGE ) {
								if ( this.getValue() || this.isChanged() )
									element.setAttribute( 'alt', this.getValue() );
							} else if ( type == PREVIEW )
								element.setAttribute( 'alt', this.getValue() );
							else if ( type == CLEANUP ) {
								element.removeAttribute( 'alt' );
							}

						}
					},
//#endregion txtAlt textbox

//#region vbox containing attributes				
					{
						id: 'basic',
						type: 'hbox',
						widths: [ '150px', '100px', '100px', '100px', '100px', '100px' ],	// was 50%, 50%
						style: 'width:400px;margin-left:0;margin-right:0;',
						// width and height
						children: [ 
//#region hbox containing width/height and ratiolock/reset buttons								
						{
							type: 'hbox',
//							requiredContent: 'img{width,height}',
							padding: 1,
							widths: [ '50px', '100px' ],	// was 50%, 50%
							children: [ 
//#region txtWidth textbox										
							{
								type: 'text',
								width: '45px',
								id: 'txtWidth',
								label: editor.lang.common.width,
								onKeyUp: onSizeChange,
								onChange: function() {
									commitInternally.call( this, 'advanced:txtdlgGenStyle' );
								},
								validate: function() {
									var aMatch = this.getValue().match( regexGetSizeOrEmpty ),
										isValid = !!( aMatch && parseInt( aMatch[ 1 ], 10 ) !== 0 );
									if ( !isValid )
										alert( editor.lang.common.invalidWidth ); // jshint ignore:line
									return isValid;
								},
								setup: setupDimension,
								commit: function( type, element ) {
									var value = this.getValue();
									if ( type == IMAGE ) {
										if ( value && editor.activeFilter.check( 'img{width,height}' ) )
											element.setStyle( 'width', CKEDITOR.tools.cssLength( value ) );
										else
											element.removeStyle( 'width' );

										element.removeAttribute( 'width' );
									} else if ( type == PREVIEW ) {
										var aMatch = value.match( regexGetSize );
										if ( !aMatch ) {
											var oImageOriginal = this.getDialog().originalElement;
											if ( oImageOriginal.getCustomData( 'isReady' ) == 'true' )
												element.setStyle( 'width', oImageOriginal.$.width + 'px' );
										} else {
											element.setStyle( 'width', CKEDITOR.tools.cssLength( value ) );
										}
									} else if ( type == CLEANUP ) {
										element.removeAttribute( 'width' );
										element.removeStyle( 'width' );
									}
								}
							},
//#endregion txtWidth textbox										
//#region txtHeight textbox										
							{
								type: 'text',
								id: 'txtHeight',
								width: '45px',
								label: editor.lang.common.height,
								onKeyUp: onSizeChange,
								onChange: function() {
									commitInternally.call( this, 'advanced:txtdlgGenStyle' );
								},
								validate: function() {
									var aMatch = this.getValue().match( regexGetSizeOrEmpty ),
										isValid = !!( aMatch && parseInt( aMatch[ 1 ], 10 ) !== 0 );
									if ( !isValid )
										alert( editor.lang.common.invalidHeight ); // jshint ignore:line
									return isValid;
								},
								setup: setupDimension,
								commit: function( type, element ) {
									var value = this.getValue();
									if ( type == IMAGE ) {
										if ( value && editor.activeFilter.check( 'img{width,height}' ) )
											element.setStyle( 'height', CKEDITOR.tools.cssLength( value ) );
										else
											element.removeStyle( 'height' );

										element.removeAttribute( 'height' );
									} else if ( type == PREVIEW ) {
										var aMatch = value.match( regexGetSize );
										if ( !aMatch ) {
											var oImageOriginal = this.getDialog().originalElement;
											if ( oImageOriginal.getCustomData( 'isReady' ) == 'true' )
												element.setStyle( 'height', oImageOriginal.$.height + 'px' );
										} else {
											element.setStyle( 'height', CKEDITOR.tools.cssLength( value ) );
										}
									} else if ( type == CLEANUP ) {
										element.removeAttribute( 'height' );
										element.removeStyle( 'height' );
									}
								}
							},
//#endregion txtHeight textbox

//#region ratiolock button
							{
								id: 'ratioLock',
								type: 'html',
								style: 'margin-top:16px;width:40px;',
								onLoad: function() {
									// Activate Reset button
									var resetButton = CKEDITOR.document.getById( btnResetSizeId ),
										ratioButton = CKEDITOR.document.getById( btnLockSizesId );
									if ( resetButton ) {
										resetButton.on( 'click', function( evt ) {
											resetSize( this );
											evt.data && evt.data.preventDefault();
										}, this.getDialog() );
										resetButton.on( 'mouseover', function() {
											this.addClass( 'cke_btn_over' );
										}, resetButton );
										resetButton.on( 'mouseout', function() {
											this.removeClass( 'cke_btn_over' );
										}, resetButton );
									}
									// Activate (Un)LockRatio button
									if ( ratioButton ) {
										ratioButton.on( 'click', function( evt ) {
											switchLockRatio( this );

											var oImageOriginal = this.originalElement,
												width = this.getValueOf( 'info', 'txtWidth' );

											if ( oImageOriginal.getCustomData( 'isReady' ) == 'true' && width ) {
												var height = oImageOriginal.$.height / oImageOriginal.$.width * width;
												if ( !isNaN( height ) ) {
													this.setValueOf( 'info', 'txtHeight', Math.round( height ) );
													updatePreview( this );
												}
											}
											evt.data && evt.data.preventDefault();
										}, this.getDialog() );
										ratioButton.on( 'mouseover', function() {
											this.addClass( 'cke_btn_over' );
										}, ratioButton );
										ratioButton.on( 'mouseout', function() {
											this.removeClass( 'cke_btn_over' );
										}, ratioButton );
									}
								},
								html: '<div>' +
									'<a href="javascript:void(0)" tabindex="-1" title="' + editor.lang.elizaimagelibrary.lockRatio +
									'" class="cke_btn_locked" id="' + btnLockSizesId + '" role="checkbox"><span class="cke_icon"></span><span class="cke_label">' + editor.lang.elizaimagelibrary.lockRatio + '</span></a>' +
									'<a href="javascript:void(0)" tabindex="-1" title="' + editor.lang.elizaimagelibrary.resetSize +
									'" class="cke_btn_reset" id="' + btnResetSizeId + '" role="button"><span class="cke_label">' + editor.lang.elizaimagelibrary.resetSize + '</span></a>' +
									'</div>'
							} 
//#endregion ratiolock button
								
							]
						},
//#endregion hbox containing width/height and ratiolock/reset buttons								

//#region txtBorder textbox									
						{
							type: 'text',
							id: 'txtBorder',
							requiredContent: 'img{border-width}',
							width: '60px',
							label: editor.lang.elizaimagelibrary.border,
							'default': '',
							onKeyUp: function() {
								updatePreview( this.getDialog() );
							},
							onChange: function() {
								commitInternally.call( this, 'advanced:txtdlgGenStyle' );
							},
							validate: CKEDITOR.dialog.validate.integer( editor.lang.elizaimagelibrary.validateBorder ),
							setup: function( type, element ) {
								if ( type == IMAGE ) {
									var value,
										borderStyle = element.getStyle( 'border-width' );
									borderStyle = borderStyle && borderStyle.match( /^(\d+px)(?: \1 \1 \1)?$/ );
									value = borderStyle && parseInt( borderStyle[ 1 ], 10 );
									isNaN( parseInt( value, 10 ) ) && ( value = element.getAttribute( 'border' ) );
									this.setValue( value );
								}
							},
							commit: function( type, element ) {
								var value = parseInt( this.getValue(), 10 );
								if ( type == IMAGE || type == PREVIEW ) {
									if ( !isNaN( value ) ) {
										element.setStyle( 'border-width', CKEDITOR.tools.cssLength( value ) );
										element.setStyle( 'border-style', 'solid' );
									} else if ( !value && this.isChanged() ) {
										element.removeStyle( 'border' );
									}

									if ( type == IMAGE )
										element.removeAttribute( 'border' );
								} else if ( type == CLEANUP ) {
									element.removeAttribute( 'border' );
									element.removeStyle( 'border-width' );
									element.removeStyle( 'border-style' );
									element.removeStyle( 'border-color' );
								}
							}
						},
//#endregion txtBorder textbox									
//#region txtHSpace textbox									
						{
							type: 'text',
							id: 'txtHSpace',
							requiredContent: 'img{margin-left,margin-right}',
							width: '60px',
							label: editor.lang.elizaimagelibrary.hSpace,
							'default': '',
							onKeyUp: function() {
								updatePreview( this.getDialog() );
							},
							onChange: function() {
								commitInternally.call( this, 'advanced:txtdlgGenStyle' );
							},
							validate: CKEDITOR.dialog.validate.integer( editor.lang.elizaimagelibrary.validateHSpace ),
							setup: function( type, element ) {
								if ( type == IMAGE ) {
									var value, marginLeftPx, marginRightPx,
										marginLeftStyle = element.getStyle( 'margin-left' ),
										marginRightStyle = element.getStyle( 'margin-right' );

									marginLeftStyle = marginLeftStyle && marginLeftStyle.match( pxLengthRegex );
									marginRightStyle = marginRightStyle && marginRightStyle.match( pxLengthRegex );
									marginLeftPx = parseInt( marginLeftStyle, 10 );
									marginRightPx = parseInt( marginRightStyle, 10 );

									value = ( marginLeftPx == marginRightPx ) && marginLeftPx;
									isNaN( parseInt( value, 10 ) ) && ( value = element.getAttribute( 'hspace' ) );

									this.setValue( value );
								}
							},
							commit: function( type, element ) {
								var value = parseInt( this.getValue(), 10 );
								if ( type == IMAGE || type == PREVIEW ) {
									if ( !isNaN( value ) ) {
										element.setStyle( 'margin-left', CKEDITOR.tools.cssLength( value ) );
										element.setStyle( 'margin-right', CKEDITOR.tools.cssLength( value ) );
									} else if ( !value && this.isChanged() ) {
										element.removeStyle( 'margin-left' );
										element.removeStyle( 'margin-right' );
									}

									if ( type == IMAGE )
										element.removeAttribute( 'hspace' );
								} else if ( type == CLEANUP ) {
									element.removeAttribute( 'hspace' );
									element.removeStyle( 'margin-left' );
									element.removeStyle( 'margin-right' );
								}
							}
						},
//#endregion txtHSpace textbox									
//#region txtHSpace textbox
						{
							type: 'text',
							id: 'txtVSpace',
							requiredContent: 'img{margin-top,margin-bottom}',
							width: '60px',
							label: editor.lang.elizaimagelibrary.vSpace,
							'default': '',
							onKeyUp: function() {
								updatePreview( this.getDialog() );
							},
							onChange: function() {
								commitInternally.call( this, 'advanced:txtdlgGenStyle' );
							},
							validate: CKEDITOR.dialog.validate.integer( editor.lang.elizaimagelibrary.validateVSpace ),
							setup: function( type, element ) {
								if ( type == IMAGE ) {
									var value, marginTopPx, marginBottomPx,
										marginTopStyle = element.getStyle( 'margin-top' ),
										marginBottomStyle = element.getStyle( 'margin-bottom' );

									marginTopStyle = marginTopStyle && marginTopStyle.match( pxLengthRegex );
									marginBottomStyle = marginBottomStyle && marginBottomStyle.match( pxLengthRegex );
									marginTopPx = parseInt( marginTopStyle, 10 );
									marginBottomPx = parseInt( marginBottomStyle, 10 );

									value = ( marginTopPx == marginBottomPx ) && marginTopPx;
									isNaN( parseInt( value, 10 ) ) && ( value = element.getAttribute( 'vspace' ) );
									this.setValue( value );
								}
							},
							commit: function( type, element ) {
								var value = parseInt( this.getValue(), 10 );
								if ( type == IMAGE || type == PREVIEW ) {
									if ( !isNaN( value ) ) {
										element.setStyle( 'margin-top', CKEDITOR.tools.cssLength( value ) );
										element.setStyle( 'margin-bottom', CKEDITOR.tools.cssLength( value ) );
									} else if ( !value && this.isChanged() ) {
										element.removeStyle( 'margin-top' );
										element.removeStyle( 'margin-bottom' );
									}

									if ( type == IMAGE )
										element.removeAttribute( 'vspace' );
								} else if ( type == CLEANUP ) {
									element.removeAttribute( 'vspace' );
									element.removeStyle( 'margin-top' );
									element.removeStyle( 'margin-bottom' );
								}
							}
						},
//#endregion txtVSpace textbox	
/*								
//#region cmbAlign combobox
						{
							id: 'cmbAlign',
							requiredContent: 'img{float}',
							type: 'select',
							widths: [ '35%', '65%' ],
							style: 'width:90px',
							label: editor.lang.common.align,
							'default': '',
							items: [
								[ editor.lang.common.notSet, '' ],
								[ editor.lang.common.alignLeft, 'left' ],
								[ editor.lang.common.alignRight, 'right' ]
								// Backward compatible with v2 on setup when specified as attribute value,
								// while these values are no more available as select options.
								//	[ editor.lang.elizaimagelibrary.alignAbsBottom , 'absBottom'],
								//	[ editor.lang.elizaimagelibrary.alignAbsMiddle , 'absMiddle'],
								//  [ editor.lang.elizaimagelibrary.alignBaseline , 'baseline'],
								//  [ editor.lang.elizaimagelibrary.alignTextTop , 'text-top'],
								//  [ editor.lang.elizaimagelibrary.alignBottom , 'bottom'],
								//  [ editor.lang.elizaimagelibrary.alignMiddle , 'middle'],
								//  [ editor.lang.elizaimagelibrary.alignTop , 'top']
							],
							onChange: function() {
								updatePreview( this.getDialog() );
								commitInternally.call( this, 'advanced:txtdlgGenStyle' );
							},
							setup: function( type, element ) {
								if ( type == IMAGE ) {
									var value = element.getStyle( 'float' );
									switch ( value ) {
										// Ignore those unrelated values.
										case 'inherit':
										case 'none':
											value = '';
									}

									!value && ( value = ( element.getAttribute( 'align' ) || '' ).toLowerCase() );
									this.setValue( value );
								}
							},
							commit: function( type, element ) {
								var value = this.getValue();
								if ( type == IMAGE || type == PREVIEW ) {
									if ( value )
										element.setStyle( 'float', value );
									else
										element.removeStyle( 'float' );

									if ( type == IMAGE ) {
										value = ( element.getAttribute( 'align' ) || '' ).toLowerCase();
										switch ( value ) {
											// we should remove it only if it matches "left" or "right",
											// otherwise leave it intact.
											case 'left':
											case 'right':
												element.removeAttribute( 'align' );
										}
									}
								} else if ( type == CLEANUP ) {
									element.removeStyle( 'float' );
								}
							}
						} 
//#endregion cmbAlign combobox
*/								

							
						]
					}
//#endregion vbox containing attributes				
				
					]
				}
				]
			};
		};

	CKEDITOR.dialog.add( 'elizaimagelibrary', function( editor ) {
		return imageLibraryDialog( editor, 'image' );
	} );

} )();
