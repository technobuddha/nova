namespace Dialogs
{
	import Filter = Widget.DefinitionsSheet.Filter;

	//#region edit
	export function filterDefinitions(filter: Filter):	JQueryPromise<Filter>
	{
		return $.Deferred<Filter>(function(defer)
		{
			Dialogs.form
			(
				{
					className:	'filterDefinitions',
					title:		'Filter Definitions',
					form:
					{
						columnWidth:	400,
						labelWidth:		0,
						numberColumns:	2,
						errorIndicator:	'none',
						rows:
						[
							{
								columns:
								[
									$('<div class="ui-widget-header">').text('Definition Type'),
									$('<div class="ui-widget-header">').text('Retrieve From'),
								]
							},
							{
								columns:
								[
									$('<div class="filter">').append( $('<div name="parameter">').onoffSwitch().val(filter.parameter)).append( $('<label>').text('Dynamic Variable')),
									$('<div class="filter">').append( $('<div name="user">').onoffSwitch().val(filter.user)).append( $('<label>').text('User')),
								]
							},
							{
								columns:
								[
									$('<div class="filter">').append( $('<div name="variable">').onoffSwitch().val(filter.variable) ).append( $('<label>').text('Variable')),
									$('<div class="filter">').append( $('<div name="system">').onoffSwitch().val(filter.system)).append( $('<label>').text('System')),
								]
							},
							{
								columns:
								[
									$('<div class="filter">').append( $('<div name="alternation">').onoffSwitch().val(filter.alternation)).append( $('<label>').text('Alternation')),
									$('<div class="filter">').append( $('<div name="internal">').onoffSwitch().val(filter.internal)).append( $('<label>').text('Internal')),
								]
							},
							{
								columns:
								[
									$('<div class="filter">').append( $('<div name="constant">').onoffSwitch().val(filter.constant)).append( $('<label>').text('Constant')),
									$('<div class="filter">').append( $('<div name="question">').onoffSwitch().val(filter.question)).append( $('<label>').text('Question'))
								]
							},
							{
								columns:
								[
									$('<div class="filter">').append( $('<div name="promptBuilder">').onoffSwitch().val(filter.promptBuilder)).append( $('<label>').text('Prompt Builder')),
								]
							},
							{
								columns:
								[
									$('<div class="filter">').append( $('<div name="definitionList">').onoffSwitch().val(filter.definitionList)).append( $('<label>').text('Prompt Builder')),
								]
							},
							{
								columns:
								[
									$('<div class="filter">').append( $('<div name="schedule">').onoffSwitch().val(filter.schedule)).append( $('<label>').text('Schedule')),
								]
							},
							{
								columns:
								[
									$('<div class="filter">').append( $('<div name="synthesized">').onoffSwitch().val(filter.synthesized) ).append( $('<label>').text('Synthesized')),
								]
							}
						]
					}
				}
			)
			//#region done
			.done
			(	function(form)
				{
					defer.resolve
					(
						{
							alternation:		form.find('[name=alternation]').val(),
							constant:			form.find('[name=constant]').val(),
							definitionList:		form.find('[name=definitionList]').val(),
							schedule:			form.find('[name=schedule]').val(),
							synthesized:		form.find('[name=synthesized]').val(),
							parameter:			form.find('[name=parameter]').val(),
							promptBuilder:		form.find('[name=promptBuilder]').val(),
							variable:			form.find('[name=variable]').val(),
							user:				form.find('[name=user]').val(),
							system:				form.find('[name=system]').val(),
							internal:			form.find('[name=internal]').val(),
							question:			form.find('[name=question]').val(),
							filteringActive:	form.find('input[type=checkbox]:not(:checked)').length > 0,
						}
					)
				}
			)
			//#endregion
			//#region fail
			.fail( defer.reject );
			//#endregion
		}).promise();
	}
	//#endregion
}