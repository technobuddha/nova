/* eslint no-var:0 */
/* eslint no-undef:0 */
/* eslint eqeqeq:0 */
/* eslint no-use-before-define:0 */
/* eslint no-unused-expressions:0 */
/* eslint one-var:0 */
/* eslint no-trailing-spaces:0 */

/**
 * @license Copyright (c) 2003-2016, CKSource - Frederico Knabben. All rights reserved.
 * For licensing, see LICENSE.md or http://ckeditor.com/license
 */

/**
 * Eliza Image Library Plugin for CKEditor adapted from the native "image" plugin included with CKEditor.

 *   A CKEditor widget that injects the URL of a NOVA Image Library into an <img> tag.
 *   The HTML of the widget is:
 *      <img src="url" alt="alt text" width="###" height="###" ></img>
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


( function() {

	CKEDITOR.plugins.add( 'elizaimagelibrary', {
		requires: 'dialog',
        lang: ['en'],
		icons: 'elizaimagelibrary', // %REMOVE_LINE_CORE%
		hidpi: true, // %REMOVE_LINE_CORE%
		init: function( editor ) {
/* N/A with command name changed
			// Abort when Image2 is to be loaded since both plugins
			// share the same button, command, etc. names (#11222).
			if ( editor.plugins.image2 )
				return;
*/
			var pluginName = 'elizaimagelibrary';

			// Register the dialog.
			CKEDITOR.dialog.add( pluginName, this.path + 'dialogs/elizaimagelibrary.js' );

			var allowed = 'img[alt,!src]{border-style,border-width,float,height,margin,margin-bottom,margin-left,margin-right,margin-top,width}',
				required = 'img[alt,src]';

			if ( CKEDITOR.dialog.isTabEnabled( editor, pluginName, 'advanced' ) )
				allowed = 'img[alt,dir,id,lang,longdesc,!src,title]{*}(*)';

			// Register the command.
			editor.addCommand( pluginName, new CKEDITOR.dialogCommand( pluginName, {
				allowedContent: allowed,
				requiredContent: required,
				contentTransformations: [
					[ 'img{width}: sizeToStyle', 'img[width]: sizeToAttribute' ],
					[ 'img{float}: alignmentToStyle', 'img[align]: alignmentToAttribute' ]
				]
			} ) );

			// Register the toolbar button.
			editor.ui.addButton && editor.ui.addButton( 'elizaimagelibrary', {
				label: editor.lang.common.image,
				command: pluginName,
				toolbar: 'insert,10'
			} );

			editor.on( 'doubleclick', function( evt ) {
				var element = evt.data.element;

				if ( element.is( 'img' ) && !element.data( 'cke-realelement' ) && !element.isReadOnly() )
					evt.data.dialog = 'elizaimagelibrary';
			} );


			// If the "contextmenu" plugin is loaded, register the listeners.
			if ( editor.contextMenu ) {
				editor.addMenuGroup( 'elizaimagelibrary' );
				editor.addMenuItem( 'editImageLibraryItem', {
					label: editor.lang.elizaimagelibrary.editMenuCommand,
					icon: this.path + 'icons/edit.png',
					command: 'elizaimagelibrary',
					group: 'elizaimagelibrary'
				});

				editor.contextMenu.addListener( function( element ) {
					if ( getSelectedImage( editor, element ) )
						return { editImageLibraryItem: CKEDITOR.TRISTATE_OFF };
				} );
			}
		},
		afterInit: function( editor ) {
			// Abort when Image2 is to be loaded since both plugins
			// share the same button, command, etc. names (#11222).
			if ( editor.plugins.image2 )
				return;

			// Customize the behavior of the alignment commands. (#7430)
			setupAlignCommand( 'left' );
			setupAlignCommand( 'right' );
			setupAlignCommand( 'center' );
			setupAlignCommand( 'block' );

			function setupAlignCommand( value ) {
				var command = editor.getCommand( 'justify' + value );
				if ( command ) {
					if ( value == 'left' || value == 'right' ) {
						command.on( 'exec', function( evt ) {
							var img = getSelectedImage( editor ),
								align;
							if ( img ) {
								align = getImageAlignment( img );
								if ( align == value ) {
									img.removeStyle( 'float' );

									// Remove "align" attribute when necessary.
									if ( value == getImageAlignment( img ) )
										img.removeAttribute( 'align' );
								} else {
									img.setStyle( 'float', value );
								}

								evt.cancel();
							}
						} );
					}

					command.on( 'refresh', function( evt ) {
						var img = getSelectedImage( editor ),
							align;
						if ( img ) {
							align = getImageAlignment( img );

							this.setState(
							( align == value ) ? CKEDITOR.TRISTATE_ON : ( value == 'right' || value == 'left' ) ? CKEDITOR.TRISTATE_OFF : CKEDITOR.TRISTATE_DISABLED );

							evt.cancel();
						}
					} );
				}
			}
		}
	} );

	function getSelectedImage( editor, element ) {
		if ( !element ) {
			var sel = editor.getSelection();
			element = sel.getSelectedElement();
		}

		if ( element && element.is( 'img' ) && !element.data( 'cke-realelement' ) && !element.isReadOnly() )
			return element;
	}

	function getImageAlignment( element ) {
		var align = element.getStyle( 'float' );

		if ( align == 'inherit' || align == 'none' )
			align = 0;

		if ( !align )
			align = element.getAttribute( 'align' );

		return align;
	}

} )();

/**
 * Determines whether dimension inputs should be automatically filled when the image URL changes in the Image plugin dialog window.
 *
 *		config.image_prefillDimensions = false;
 *
 * @since 4.5
 * @cfg {Boolean} [image_prefillDimensions=true]
 * @member CKEDITOR.config
 */

/**
 * Whether to remove links when emptying the link URL field in the Image dialog window.
 *
 *		config.image_removeLinkByEmptyURL = false;
 *
 * @cfg {Boolean} [image_removeLinkByEmptyURL=true]
 * @member CKEDITOR.config
 */
CKEDITOR.config.image_removeLinkByEmptyURL = true;

/**
 * Padding text to set off the image in the preview area.
 *
 *		config.image_previewText = CKEDITOR.tools.repeat( '___ ', 100 );
 *
 * @cfg {String} [image_previewText='Lorem ipsum dolor...' (placeholder text)]
 * @member CKEDITOR.config
 */
