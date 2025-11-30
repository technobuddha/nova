/**
Use this when creating a widget, as a workspace for testing it through the UI.
This file is really just a modal dialog where you assign your widget to the content it shows.
In order to activate it, you must set the global WidgetTester.Activated to true.
It will add a button to the far right of the top line of Nova that opens the dialog box. 
It has no impact when not on localhost.

ALERT: It is vital that you don't write changes to this file into a changeset. It should
remain virgin, with WidgetTester.Activated set to false.
*/

namespace WidgetTester
{
	/**
	 * Set this to true when working with the widget. 
	 */
	export var Activated = false;

	export function Run()
	{
		let content: JQuery = $('<div>');	// attach your widget here. Customize as needed

		Dialogs.message('Tester', content);
	}
}