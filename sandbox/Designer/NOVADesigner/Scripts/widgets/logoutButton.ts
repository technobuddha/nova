interface JQueryElizaNamespace
{
	logoutButton: JQueryUI.Widget;
}

interface JQuery
{
	logoutButton(...args: any[]):		any;
}

namespace Widgets
{
	$.widget
	(	'eliza.logoutButton',
		{
			//#region options
			options:
			{
				titlebar: null,	// titleBar widget's main element
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= this;
				let element	= widget.element;

				widget._super();

				element
				.addClass('logoutButton')
				.attr('title', 'Logged in as: ' + Access.getDisplayName())
				.on
				(	'click',
					function(event)
					{
						event.stopPropagation();
						Access.keepAlive();	// because stopPropagation prevents window.click from doing this

						$('<ul>').popupMenu({ anchor: $(this), my: 'right bottom', at: 'right top' })
						.popupMenu
						(	'addMenu',
							{
								// Display the user name
								icon:		'ui-icon-blank',
								text:		Access.getDisplayName(),
								separator:	false,
								enabled:	false
							}
						)
						.popupMenu
						(	'addMenu',
							{
								// Logout command 'reboots' the UI
								icon:		'ui-icon-locked',
								text:		'Log out',
								separator:	true,
								enabled:	true,
								onClick:	function()
								{
									widget.logout();
								}
							}
						)
						.focus();
					}
				);
			},
			//#region logout
			logout:						function()
			{
				Dialogs.confirm
				(
					{
						title:		'Confirm log out',
						message:	'Do you want to log out?',
						onOK:		function()
						{
							UI.tryToAbandonChanges('log out')
							.done
							(	function()
								{
									Access.logout(function() { window.location.href = window.location.href; });
								}
							);
						},
						width: 300,
					}
				);
			},
			//#endregion
		}
	);
}
