namespace PromptLists
{
	//#region class PromptList
	export class PromptList implements Definitions.DefinitionNameHost
	{
		constructor(object?: any)
		{
			this.IsMarked			= _.defaultTo(object && object.IsMarked,		false);
			this.List				= _.defaultTo(object && object.List,			new Array<Prompts.Prompt>());

			this.List				= _.map(this.List, (prompt) => Prompts.deserialize(prompt));
		}

		public		IsMarked:		boolean;
		public		List:			Array<Prompts.Prompt>;

		//#region prepend
		public		prepend(text: string): PromptList
		{
			if(this.List.length > 0)
			{
				let first	= this.List[0];
				if(first instanceof Prompts.StaticPrompt)
				{
					first.Text	= text + first.Text;
					return this;
				}
			}

			this.List.unshift(new Prompts.StaticPrompt( { Text: text } ));;
			return this;
		}
		//#endregion
		//#region serialize
		public		serialize(): any
		{
			let serial	= $.extend( { }, this);
			serial.List	= _.map(this.List, (p) => p.serialize());
			return serial;
		}
		//#endregion
		//#region unmark
		public		unmark(): PromptList
		{
			let unmarked	= <Prompts.Prompt[]>[];

			_.each
			(	this.List,
				function(prompt)
				{
					if(prompt instanceof Prompts.MarkedLineBreak)
					{
						let ump	= new Prompts.LineBreak();
						unmarked.push(ump);
					}
					else
					if(prompt instanceof Prompts.MarkedPromptComposite)
					{
						_.each
						(	prompt.Fragments,
							function(fragment)
							{
								if(fragment instanceof Fragments.DefinitionFragment)
								{
									let ump			= new Prompts.DynamicPrompt();
									ump.Definition	= fragment.Definition;
									ump.SpokenAs	= fragment.SpokenAs;
									ump.Functions	= fragment.Functions;
									unmarked.push(ump);
								}
								else
								if(fragment instanceof Fragments.TextFragment)
								{
									unmarked.push(new Prompts.StaticPrompt({ Text: fragment.Text }));
								}
								else
									throw new Error('Unidentified fragment in marked prompt.');
							}
						);
					}
					else
					if(prompt instanceof Prompts.MarkedNonSpokenPrompt)
					{
						let	ump		= new Prompts.StaticPrompt();
						ump.Text	= prompt.Text;
						unmarked.push(ump);
					}
					else
						unmarked.push(prompt);
				}
			);

			this.IsMarked	= false;
			this.List		= unmarked;

			return this;
		}
		//#endregion
		//#region unbind
		public		unbind(): PromptList
		{
			_.each
			(	this.List,
				function(prompt)
				{
					prompt.unbind();
				}
			);

			return this;
		}
		//#endregion
		//#region cleanup
		public		cleanup(): void
		{
			if(!this.IsMarked)
			{
				let	last	= <Prompts.Prompt>null;
				let i		= 0;

				while(i < this.List.length)
				{
					let curr	= this.List[i];

					if(curr instanceof Prompts.StaticPrompt)
					{
						if(curr.Text === String.empty)
						{
							this.List.remove(i--);
							continue;
						}
						else
						if(last instanceof Prompts.StaticPrompt)
						{
							last.Text += curr.Text;
							this.List.remove(i--);
							continue;
						}
					}

					last = curr;
					i++;
				}

				if(this.List.length === 1)
				{
					let first = this.List[0];
					if(first instanceof Prompts.StaticPrompt && first.Text === String.empty)
						this.List.length = 0;
				}
			}
		}
		//#endregion
		//#region getText
		public		getText(): string
		{
			if(this.IsMarked)
				throw new Error('getText is not supported on marked prompts');

			return _.map(this.List, (prompt) => prompt.getText()).join(String.empty);
		}
		//#endregion
		//#region setText
		public		setText(value: string): PromptList
		{
			if(this.IsMarked)
				throw new Error('getText is not supported on marked prompts');

			let text	= String.empty;
			value		= value.replace(/(\r\n|\n\r|\n|\r|‖)/g, '¶');
			this.List	= [];

			for(let i = 0; i < value.length; ++i)
			{
				let c = value[i];

				if(c === '[')
				{
					if(text !== String.empty)
						this.List.push(Prompts.StaticPrompt.fromText(text));

					text	= String.empty;
					for(++i; i < value.length; ++i)
					{
						c = value[i];

						if(c === '⦕')
						{
							text	+= c;
							for(++i; i < value.length; ++i)
							{
								c		 = value[i];
								text	+= c;

								if(c === '⦖') break;
							}
						}
						else
						if(c === ']')
							break;
						else
							text += c;
					}

					if(text !== String.empty)
					{
						this.List.push(Prompts.DynamicPrompt.fromText(text));
						text = String.empty;
					}
				}
				else
				if(c === '¶')
				{
					if(text !== String.empty)
						this.List.push(Prompts.StaticPrompt.fromText(text));
					this.List.push(new Prompts.LineBreak());
					text = String.empty;
				}
				else
					text += c;
			}

			if(text !== String.empty)
				this.List.push(Prompts.StaticPrompt.fromText(text));

			return this;
		}
		//#endregion
		//#region isEmpty
		public		isEmpty(): boolean
		{
			if(this.List.length === 0)
				return true;
			else
			if(this.List.length === 1)
			{
				let first	= this.List[0];
				if(first instanceof Prompts.StaticPrompt)
					return first.Text.trim() === String.empty;
			}

			return false;
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return _.uniq(_.flatten(_.map(this.List, (p) => p.scanDefinitions())));
		}
		//#endregion
		//#region renameDefinition
		/**
		Renames definitions that match originalName.
		*/
		public renameDefinition(originalName: string, newName: string):	boolean
		{
			let changed = false;
			for (let i = 0; i < this.List.length; i++)
				if (this.List[i].renameDefinition(originalName, newName))
					changed = true;
			return changed;
		}
		//#endregion
		//#region validate
		/**
		 * Determines if the underlying data is valid.
		 * Returns an error message for the first error found and null if it is valid.
		 * @param application
		 */
		public validate(application: Applications.Application): string
		{
			for (let i = 0; i < this.List.length; i++)
			{
				let msg = this.List[i].validate(application);
				if (msg)
					return msg;
			}
			return null;
		}
		//#endregion

	}
	//#endregion
	//#region deserialize
	export function deserialize(object: any): PromptList
	{
		if(object)
		{
			if(object instanceof PromptList)
				return object;
			else
				return new PromptList(object);
		}
		else
			return null;
	}
	//#endregion

	export	function	pardonMe(question: PromptList, semantics: Array<string>, lang: string)
	{
		let spanishSemanticsMap =
		{
			'yes':				'sí',
			'no':				'no',
			'not sure':			'no me acuerdo',	// = I don't remember
			'maybe':			'tal vez',
			'does not apply':	'continúe',
			'dont remember':	'no me acuerdo',
			'sometimes':		'algunas veces',

/* original. After Mira reviewed, several of these grammars are never used and several needed tweaking
			'yes': 's\u00ED', // 'sí',
			'no': 'no',
			'not sure': 'no es seguro',
			'maybe': 'tal vez',
			'dont know': 'no se',
			'does not apply': 'no se aplica',
			'dont remember': 'no recuerdo',
			'repeat': 'repetir',
			'hold': 'mantener',
			'wrongnumber': 'n\u00FAmero equivocado',	// número
			'some': 'algunos',
			'sometimes': 'a veces',
			'somewhat': 'algo',
			'pickup': 'levantar',
			'transfer requested': 'transferencia solicitada',
			'transfer requested1': 'transferencia solicitada',
			'transfer requested2': 'transferencia solicitada'
*/
		};
		let answer	= new PromptList(_.cloneDeep(question)).unmark();

		semantics = _.map(semantics, (s) => s.toLowerCase().replace(/_/g, ' '));

		if(semantics.includes('yes') && semantics.includes('no'))
		{
			let qText	= question.getText();
			let please	: string;
			let or		: string;

			switch (lang)
			{
				case 'sp':
				{
					please	= 'por favor dígame ';
					or		= 'o';
					break;
				}

				default:
				{
					please	= 'please say ';
					or		= 'or';
					break;
				}
			}

			// if the question prompt starts with Please say, use it verbatim
			if(!qText.toLowerCase().startsWith(please.toLowerCase()))
			{
				switch (lang)
				{
					case 'sp':
						for (let i = 0; i < semantics.length; i++)
							if (spanishSemanticsMap[semantics[i]] !== undefined)
								semantics[i] = spanishSemanticsMap[semantics[i]];
						break;
					default:
						break;
				}
				answer.prepend(`${please}${semantics.coordinate(or)}. `);
			}
		}

		return answer.prepend(lang === 'sp' ? 'Perd\u00F3n, ' : 'Pardon me, ');
	};
}
