namespace UI.Form
{
	export interface UIRow
	{
		errorMessageName?:			string;
		className?:				string;

		message?:				string;
		icon?:					string;

		label?:					string;
		columns?:				Array<JQuery>;
		key?:					string;
		custom?:				JQuery|Array<JQuery>;	// when assigned, this jquery is emitted verbatim, nothing else
		rowValidator?:			(row: JQuery) => void;
		sortable?:				boolean;
	}

	export type	ErrorIndicator	=	'image'
								|	'row'
								|	'none'
								;

	export interface UIForm
	{
		errorIndicator?:					ErrorIndicator;
		numberColumns?:						number;
		labelWidth?:						number;
		columnWidth?:						number | Array<number>;
		buttonWidth?:						number;
		className?:							string;
		rows?:								Array<UIRow>;
		instanceCreated?:					(form: Widget.UIform.Widget)=> void;
		instancePopulated?:					(form: Widget.UIform.Widget)=> void;

	}

	export function create(options: Widget.UIform.Options): JQuery
	{
		return $.eliza.UIform(options).element;
	}

	export function row(row: UIRow, form?: UIForm): JQuery
	{
		form	= $.extend
		(
			{
				errorIndicator: 'image',
				labelWidth:		200,
				columnWidth:	200,
				buttonWidth:	0,
			},
			form
		);

		return $.eliza.UIform_row( { row: row, form: form } ).element;
	}
}