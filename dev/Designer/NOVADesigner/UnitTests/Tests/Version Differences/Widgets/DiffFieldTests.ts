/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace DiffFieldTests
	{

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public valueHoldingDiffField_confirmFactoryRegistration()
			{
			}

			// This is an abstract class. Using the implementation of StringDiffField.
			// But only testing elements in the valueHolding.
			public valueHoldingDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.testValueHoldingDiffField({}));
				this.isTrue(element['testValueHoldingDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.testValueHoldingDiffField('instance'));
				this.areIdentical(UI.WidgetFactory.Default, element.testValueHoldingDiffField('option', 'WidgetFactory'));
				this.areIdentical(Declarations.ThemeName.Default, element.testValueHoldingDiffField('option', 'Theme'));
				this.areIdentical(Declarations.VersionDifferences.DiffSide.NotSpecified, element.testValueHoldingDiffField('option', 'DiffSide'));
				this.areIdentical('null', element.testValueHoldingDiffField('option', 'NullClass'));
				this.areIdentical('', element.testValueHoldingDiffField('option', 'NullHtml'));
				this.areIdentical('added', element.testValueHoldingDiffField('option', 'AddedClass'));
				this.areIdentical('deleted', element.testValueHoldingDiffField('option', 'DeletedClass'));
				this.areIdentical('unchanged', element.testValueHoldingDiffField('option', 'UnchangedClass'));
				this.areIdentical('changed', element.testValueHoldingDiffField('option', 'ChangedClass'));
			}

			// This is an abstract class. Using the implementation of StringDiffField.
			// But only testing elements in the valueHolding.
			public valueHoldingDiffField_create_withOptions()
			{
				let factory = new UI.WidgetFactory();
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.testValueHoldingDiffField(
				{
					WidgetFactory: factory,
					DiffSide: Declarations.VersionDifferences.DiffSide.Revision,
					Theme: 'ThemeDIFFERENT',
					NullClass: 'NullDIFFERENT',
					NullHtml: 'DIFFERENTHTML',
					UnchangedClass:'UnchangedDIFFERENT',
					ChangedClass:'ChangedDIFFERENT',
					AddedClass:'AddedDIFFERENT',
					DeletedClass:'RemovedDIFFERENT',
				}));
				this.isTrue(element['testValueHoldingDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.testValueHoldingDiffField('instance'));
				this.areIdentical(factory, element.testValueHoldingDiffField('option', 'WidgetFactory'));
				this.areIdentical('ThemeDIFFERENT', element.testValueHoldingDiffField('option', 'Theme'));
				this.areIdentical(Declarations.VersionDifferences.DiffSide.Revision, element.testValueHoldingDiffField('option', 'DiffSide'));
				this.areIdentical('NullDIFFERENT', element.testValueHoldingDiffField('option', 'NullClass'));
				this.areIdentical('DIFFERENTHTML', element.testValueHoldingDiffField('option', 'NullHtml'));
				this.areIdentical('AddedDIFFERENT', element.testValueHoldingDiffField('option', 'AddedClass'));
				this.areIdentical('RemovedDIFFERENT', element.testValueHoldingDiffField('option', 'DeletedClass'));
				this.areIdentical('UnchangedDIFFERENT', element.testValueHoldingDiffField('option', 'UnchangedClass'));
				this.areIdentical('ChangedDIFFERENT', element.testValueHoldingDiffField('option', 'ChangedClass'));
			}

			public valueHoldingDiffField_setValue_Unchanged()
			{
				let element = $('<div>').addClass('parent');
				element.testValueHoldingDiffField({});

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Unchanged;
				testValue.Original = "ORIGINAL";
				testValue.Revision = "REVISION";
				element.testValueHoldingDiffField('setValue', testValue);

				this.isTrue(element.hasClass('Test'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('unchanged'));
			}

			public valueHoldingDiffField_setValue_Changed_Original()
			{
				let element = $('<div>').addClass('parent');
				element.testValueHoldingDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "ORIGINAL";
				testValue.Revision = "REVISION";
				element.testValueHoldingDiffField('setValue', testValue);

				this.isTrue(element.hasClass('Test'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
			}

			public valueHoldingDiffField_setValue_Changed_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.testValueHoldingDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "ORIGINAL";
				testValue.Revision = "REVISION";
				element.testValueHoldingDiffField('setValue', testValue);

				this.isTrue(element.hasClass('Test'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
			}

			public valueHoldingDiffField_setValue_Added_Original()
			{
				let element = $('<div>').addClass('parent');
				element.testValueHoldingDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Added;
				testValue.Original = "ORIGINAL";
				testValue.Revision = "REVISION";
				element.testValueHoldingDiffField('setValue', testValue);

				this.isTrue(element.hasClass('Test'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('added'));
			}

			public valueHoldingDiffField_setValue_Added_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.testValueHoldingDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Added;
				testValue.Original = "ORIGINAL";
				testValue.Revision = "REVISION";
				element.testValueHoldingDiffField('setValue', testValue);

				this.isTrue(element.hasClass('Test'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('added'));
			}

			public valueHoldingDiffField_setValue_Removed_Original()
			{
				let element = $('<div>').addClass('parent');
				element.testValueHoldingDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Removed;
				testValue.Original = "ORIGINAL";
				testValue.Revision = "REVISION";
				element.testValueHoldingDiffField('setValue', testValue);

				this.isTrue(element.hasClass('Test'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('deleted'));
			}

			public valueHoldingDiffField_setValue_Removed_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.testValueHoldingDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Removed;
				testValue.Original = "ORIGINAL";
				testValue.Revision = "REVISION";
				element.testValueHoldingDiffField('setValue', testValue);

				this.isTrue(element.hasClass('Test'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('deleted'));
			}

			public valueHoldingDiffField_setValue_Null()
			{
				let element = $('<div>').addClass('parent');
				element.testValueHoldingDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Revision,  
					NullHtml: 'NULL'
				});

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Null;
				element.testValueHoldingDiffField('setValue', testValue);

				this.isTrue(element.hasClass('Test'));

				this.isTrue(element.hasClass('null'));
				this.areIdentical("NULL", element.html());
			}


// --- StringDiffField ------------------------------------------------------------

			public stringDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.EnumeratedStringDifferenceResult)));
			}

			public stringDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.stringDiffField({}));
				this.isTrue(element['stringDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.stringDiffField('instance'));
				this.isTrue(element.hasClass('string'));

			// empty html
				this.areIdentical("&nbsp;", element.html());
			}

			public stringDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.stringDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.stringDiffField('setValue', testValue);

				this.isTrue(element.hasClass('string'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("abc", container.html());
			}

			public stringDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.stringDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.stringDiffField('setValue', testValue);

				this.isTrue(element.hasClass('string'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());
			}

			public stringDiffField_setValueTwice()
			{
				let element = $('<div>').addClass('parent');
				element.stringDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.stringDiffField('setValue', testValue);

				this.isTrue(element.hasClass('string'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());

				testValue.Revision = "!!!";
				element.stringDiffField('setValue', testValue);
				container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("!!!", container.html());
			}

// --- booleanDiffField -------------------------------------------

			public booleanDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.BooleanDifferenceResult)));
			}

			public booleanDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.booleanDiffField({}));
				this.isTrue(element['booleanDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.booleanDiffField('instance'));
				this.areIdentical('true', element.booleanDiffField('option', 'TrueClass'));
				this.areIdentical('false', element.booleanDiffField('option', 'FalseClass'));
				this.isTrue(element.hasClass('boolean'));

			// empty html
				this.areIdentical("", element.html());
			}

			public booleanDiffField_create_withOptions()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.booleanDiffField(
				{
						TrueClass:'TrueDIFFERENT',
						FalseClass:'FalseDIFFERENT'
				}));
				this.isTrue(element['booleanDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.booleanDiffField('instance'));
				this.areIdentical('TrueDIFFERENT', element.booleanDiffField('option', 'TrueClass'));
				this.areIdentical('FalseDIFFERENT', element.booleanDiffField('option', 'FalseClass'));
				this.isTrue(element.hasClass('boolean'));

			// empty html
				this.areIdentical("", element.html());
			}

			public booleanDiffField_setValue_False()
			{
				let element = $('<div>').addClass('parent');
				element.booleanDiffField({ FalseClass: 'FalseDIFFERENT' });

				let testValue = new VersionDifferences.BooleanDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Unchanged;
				testValue.Original = false;
				testValue.Revision = false;
				element.booleanDiffField('setValue', testValue);

				this.isTrue(element.hasClass('boolean'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('unchanged'));
				this.isTrue(container.hasClass('FalseDIFFERENT'));
				this.areIdentical("", container.html());
			}

			public booleanDiffField_setValue_True()
			{
				let element = $('<div>').addClass('parent');
				element.booleanDiffField({ TrueClass: 'TrueDIFFERENT' });

				let testValue = new VersionDifferences.BooleanDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Unchanged;
				testValue.Original = true;
				testValue.Revision = true;
				element.booleanDiffField('setValue', testValue);

				this.isTrue(element.hasClass('boolean'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('unchanged'));
				this.isTrue(container.hasClass('TrueDIFFERENT'));
				this.areIdentical("", container.html());
			}

			public booleanDiffField_setValueTwice()
			{
				let element = $('<div>').addClass('parent');
				element.booleanDiffField({ TrueClass: 'TrueDIFFERENT', FalseClass: 'FalseDIFFERENT' });

				let testValue = new VersionDifferences.BooleanDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Unchanged;
				testValue.Original = true;
				testValue.Revision = true;
				element.booleanDiffField('setValue', testValue);

				this.isTrue(element.hasClass('boolean'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('unchanged'));
				this.isTrue(container.hasClass('TrueDIFFERENT'));
				this.areIdentical("", container.html());

				testValue.Original = false;
				element.booleanDiffField('setValue', testValue);

				container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('unchanged'));
				this.isTrue(container.hasClass('FalseDIFFERENT'));
				this.areIdentical("", container.html());
			}


// --- integerDiffField -------------------------------------------

			public integerDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.IntegerDifferenceResult)));
			}

			public integerDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.integerDiffField({}));
				this.isTrue(element['integerDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.integerDiffField('instance'));
				this.isTrue(element.hasClass('integer'));

			// empty html
				this.areIdentical("", element.html());
			}

			public integerDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.integerDiffField({ 'DiffSide': Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.IntegerDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = 1000;
				testValue.Revision = 2000;
				element.integerDiffField('setValue', testValue);

				this.isTrue(element.hasClass('integer'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("1000", container.html());
			}

			public integerDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.integerDiffField({ 'DiffSide': Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.IntegerDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = 1000;
				testValue.Revision = 2000;
				element.integerDiffField('setValue', testValue);

				this.isTrue(element.hasClass('integer'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("2000", container.html());
			}

// --- enumeratedTypeDiffField -------------------------------------------

			public enumeratedTypeDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.EnumeratedTypeDifferenceResult)));
			}

			public enumeratedTypeDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.enumeratedTypeDiffField({}));
				this.isTrue(element['enumeratedTypeDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.enumeratedTypeDiffField('instance'));
				this.isTrue(element.hasClass('enumeratedType'));
				this.isNull(element.enumeratedTypeDiffField('option', 'EnumValues'));
				this.isNull(element.enumeratedTypeDiffField('option', 'EnumTypeName'));
				this.isNotNull(element.enumeratedTypeDiffField('option', 'ThemeNames'));
				this.areIdentical(2, element.enumeratedTypeDiffField('option', 'ThemeNames').length);
				this.areIdentical(Declarations.ThemeName.FriendlyNames, element.enumeratedTypeDiffField('option', 'ThemeNames')[0]);
				this.areIdentical(Declarations.ThemeName.Default, element.enumeratedTypeDiffField('option', 'ThemeNames')[1]);
				
			// empty html
				this.areIdentical("", element.html());
			}

			public enumeratedTypeDiffField_create_withEnumValues()
			{
				let enumValues = {
							0: 'Zero',
							1: 'One',
							2: 'Two'
						};
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.enumeratedTypeDiffField(
				{
					EnumValues: enumValues
				}));
				this.isTrue(element['enumeratedTypeDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.enumeratedTypeDiffField('instance'));
				this.isTrue(element.hasClass('enumeratedType'));
				// for some reason, the object in the options is not the identical instance. (Need to track down why)
				// So test other characteristics.
				let fromOptions = element.enumeratedTypeDiffField('option', 'EnumValues');
				this.isNotNullOrUndefined(enumValues, fromOptions);
				this.areIdentical('Zero', fromOptions[0]);
				
			// empty html
				this.areIdentical("", element.html());
			}

			public enumeratedTypeDiffField_create_withFactoryAndLocalEnumName()
			{
				let enumValues = <Factories.EnumTypeMap>{
							0: 'Zero',
							1: 'One',
							2: 'Two'
						};
				let factory = new Factories.EnumTypeMapsFactory();
				factory.register(Declarations.ThemeName.Default, 'enumValues', enumValues);
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.enumeratedTypeDiffField(
				{
					EnumTypeMapsFactory: factory,
					EnumTypeName: 'enumValues',
					EnumValues: null
				}));
				this.isTrue(element['enumeratedTypeDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.enumeratedTypeDiffField('instance'));
				this.isTrue(element.hasClass('enumeratedType'));
				// for some reason, the object in the options is not the identical instance. (Need to track down why)
				// So test other characteristics.
				let fromOptions = element.enumeratedTypeDiffField('option', 'EnumValues');
				this.isNotNullOrUndefined(enumValues, fromOptions);
				this.areIdentical('Zero', fromOptions[0]);
				
			// empty html
				this.areIdentical("", element.html());
			}

			public enumeratedTypeDiffField_setValue_Original()
			{
				let enumValues = {
							0: 'Zero',
							1: 'One',
							2: 'Two'
						};
				let element = $('<div>').addClass('parent');
				element.enumeratedTypeDiffField(
					{ 
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original,
						'EnumValues': enumValues
					});

				let testValue = new VersionDifferences.EnumeratedTypeDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = 0;
				testValue.Revision = 1;
				testValue.EnumeratedTypeName = 'TESTENUM';
				element.enumeratedTypeDiffField('setValue', testValue);

				this.isTrue(element.hasClass('enumeratedType'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("Zero", container.html());
				testValue.Original = 2;
				element.enumeratedTypeDiffField('setValue', testValue);
				this.isTrue(element.hasClass('enumeratedType'));
				container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("Two", container.html());

				// as a number not in EnumValues
				testValue.Original = 2000;
				element.enumeratedTypeDiffField('setValue', testValue);
				this.isTrue(element.hasClass('enumeratedType'));
				container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("2000", container.html());
			}

			public enumeratedTypeDiffField_setValue_Revision()
			{
				let enumValues = {
							0: 'Zero',
							1: 'One',
							2: 'Two'
						};
				let element = $('<div>').addClass('parent');
				element.enumeratedTypeDiffField(
					{ 
						'DiffSide': Declarations.VersionDifferences.DiffSide.Revision,
						'EnumValues': enumValues
					});

				let testValue = new VersionDifferences.EnumeratedTypeDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = 0;
				testValue.Revision = 1;
				testValue.EnumeratedTypeName = 'TESTENUM';
				element.enumeratedTypeDiffField('setValue', testValue);

				this.isTrue(element.hasClass('enumeratedType'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("One", container.html());
				testValue.Revision = 2;
				element.enumeratedTypeDiffField('setValue', testValue);
				this.isTrue(element.hasClass('enumeratedType'));
				container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("Two", container.html());

				// as a number not in EnumValues
				testValue.Revision = 2000;
				element.enumeratedTypeDiffField('setValue', testValue);
				this.isTrue(element.hasClass('enumeratedType'));
				container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("2000", container.html());
			}


// --- freeFormStringDiffField ----------------------------------
			public freeFormStringDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.FreeFormStringDifferenceResult)));
			}

			public freeFormStringDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.freeFormStringDiffField({}));
				this.isTrue(element['freeFormStringDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.freeFormStringDiffField('instance'));
				this.isTrue(element.hasClass('freeFormString'));
				this.areIdentical('partAdded', element.freeFormStringDiffField('option', 'PartAddedClass'));
				this.areIdentical('partRemoved', element.freeFormStringDiffField('option', 'PartRemovedClass'));

			// empty html
				this.areIdentical("&nbsp;", element.html());
			}

			public freeFormStringDiffField_createWithOptions()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.freeFormStringDiffField(
					{
						PartAddedClass: 'PartAddedDIFFERENT',
						PartRemovedClass: 'PartRemovedDIFFERENT',
					}));
				this.isTrue(element['freeFormStringDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.freeFormStringDiffField('instance'));
				this.isTrue(element.hasClass('freeFormString'));
				this.areIdentical('PartAddedDIFFERENT', element.freeFormStringDiffField('option', 'PartAddedClass'));
				this.areIdentical('PartRemovedDIFFERENT', element.freeFormStringDiffField('option', 'PartRemovedClass'));

			// empty html
				this.areIdentical("&nbsp;", element.html());
			}


			public freeFormStringDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.freeFormStringDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bcdef";
				let part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				let part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				let part3 = new VersionDifferences.StringPart();
				part3.Action = "add";
				part3.Text = "def";
				testValue.Parts.push(part3);
				element.freeFormStringDiffField('setValue', testValue);

				this.isTrue(element.hasClass('freeFormString'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
			// <span class="FreeFormString"><span class="Changed"><span class="NoParts">abc</span></span></span>

				let fieldDisplay = container.children().first();
				this.isTrue(fieldDisplay.hasClass('NoParts'));
				this.areIdentical('abc', fieldDisplay.text());

			}

			public freeFormStringDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.freeFormStringDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bcdef";
				let part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				let part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				let part3 = new VersionDifferences.StringPart();
				part3.Action = "add";
				part3.Text = "def";
				testValue.Parts.push(part3);
				element.freeFormStringDiffField('setValue', testValue);

				this.isTrue(element.hasClass('freeFormString'));
				let container = element.children().first();

			// <span class="diffResult Property Field ValueHolding FreeFormString"><span class="Changed"><span class="PartRemoved">a</span><span>bc</span><span class="PartAdded">def</span></span></span>
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));

				let fieldDisplay = container.children().first();
				this.isTrue(fieldDisplay.hasClass('partRemoved'));
				this.areIdentical('a', fieldDisplay.text());
				fieldDisplay = container.children(':nth-child(2)').first();
				this.areIdentical('bc', fieldDisplay.text());
				fieldDisplay = container.children(':nth-child(3)').first();
				this.isTrue(fieldDisplay.hasClass('partAdded'));
				this.areIdentical('def', fieldDisplay.text());

			}

			public freeFormStringDiffField_setValueTwoLines_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.freeFormStringDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bc\ndef";
				let part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				let part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				let part3 = new VersionDifferences.StringPart();
				part3.Action = "lf";
				part3.Text = "";
				testValue.Parts.push(part3);
				let part4 = new VersionDifferences.StringPart();
				part4.Action = "add";
				part4.Text = "def";
				testValue.Parts.push(part4);
				element.freeFormStringDiffField('setValue', testValue);

				this.isTrue(element.hasClass('freeFormString'));
				let container = element.children().first();

			// <span class="diffResult Property Field ValueHolding FreeFormString"><span class="Changed"><span class="PartRemoved">a</span><span>bc</span><br /><span class="PartAdded">def</span></span></span>
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));

				let fieldDisplay = container.children().first();
				this.isTrue(fieldDisplay.hasClass('partRemoved'));
				this.areIdentical('a', fieldDisplay.text());
				fieldDisplay = container.children(':nth-child(2)').first();
				this.areIdentical('bc', fieldDisplay.text());
				fieldDisplay = container.children(':nth-child(3)').first();
				this.areIdentical("BR", fieldDisplay[0].nodeName);
				fieldDisplay = container.children(':nth-child(4)').first();
				this.isTrue(fieldDisplay.hasClass('partAdded'));
				this.areIdentical('def', fieldDisplay.text());

			}
			public freeFormStringDiffField_setValueTwice_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.freeFormStringDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bcdef";
				let part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				let part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				let part3 = new VersionDifferences.StringPart();
				part3.Action = "add";
				part3.Text = "def";
				testValue.Parts.push(part3);
				element.freeFormStringDiffField('setValue', testValue);

				this.isTrue(element.hasClass('freeFormString'));
				let container = element.children().first();

			// <span class="diffResult Property Field ValueHolding FreeFormString"><span class="Changed"><span class="PartRemoved">a</span><span>bc</span><span class="PartAdded">def</span></span></span>
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));

				let fieldDisplay = container.children().first();
				this.isTrue(fieldDisplay.hasClass('partRemoved'));
				this.areIdentical('a', fieldDisplay.text());
				fieldDisplay = container.children(':nth-child(2)').first();
				this.areIdentical('bc', fieldDisplay.text());
				fieldDisplay = container.children(':nth-child(3)').first();
				this.isTrue(fieldDisplay.hasClass('partAdded'));
				this.areIdentical('def', fieldDisplay.text());

				testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bcxyz";
				part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				part3 = new VersionDifferences.StringPart();
				part3.Action = "add";
				part3.Text = "xyz";
				testValue.Parts.push(part3);
				element.freeFormStringDiffField('setValue', testValue);

				this.isTrue(element.hasClass('freeFormString'));
				container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));

				fieldDisplay = container.children().first();
				this.isTrue(fieldDisplay.hasClass('partRemoved'));
				this.areIdentical('a', fieldDisplay.text());
				fieldDisplay = container.children(':nth-child(2)').first();
				this.areIdentical('bc', fieldDisplay.text());
				fieldDisplay = container.children(':nth-child(3)').first();
				this.isTrue(fieldDisplay.hasClass('partAdded'));
				this.areIdentical('xyz', fieldDisplay.text());
			}


// --- promptListDiffField ----------------------------------
			public promptListDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(Declarations.StyleName.PromptList, 
						VersionDifferences.FreeFormStringDifferenceResult)));
			}

			public promptListDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.promptListDiffField({}));
				this.isTrue(element['promptListDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.promptListDiffField('instance'));
				this.isTrue(element.hasClass('promptList'));	// it adds 'list' in the child node

			// empty html
				this.areIdentical("&nbsp;", element.html());
			}


			public promptListDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.promptListDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bcdef";
				let part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				let part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				let part3 = new VersionDifferences.StringPart();
				part3.Action = "add";
				part3.Text = "def";
				testValue.Parts.push(part3);
				element.promptListDiffField('setValue', testValue);

				this.isTrue(element.hasClass('promptList'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
			// <span class="FreeFormString promptList"><span class="Changed"><ul class="list"><li class="NoParts">abc</li></li></span></span>

				let promptListUL = container.children().first();
				this.isTrue(promptListUL.hasClass('list'));
				this.isTrue(promptListUL.length > 0);
				this.areIdentical("UL", promptListUL[0].tagName);
				let promptListItem = promptListUL.children().first();
				this.isTrue(promptListItem.length > 0);
				this.areIdentical("LI", promptListItem[0].tagName);
				this.isTrue(promptListItem.hasClass('NoParts'));
				this.areIdentical('abc', promptListItem.text());

			}

			public promptListDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.promptListDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bcdef";
				let part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				let part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				let part3 = new VersionDifferences.StringPart();
				part3.Action = "add";
				part3.Text = "def";
				testValue.Parts.push(part3);
				element.promptListDiffField('setValue', testValue);

				this.isTrue(element.hasClass('promptList'));
				let container = element.children().first();

			// <span class="diffResult Property Field ValueHolding FreeFormString promptList"><span class="Changed"><ul class="list"><li class="paragraph paragraphList"><span class="PartRemoved">a</span><span>bc</span><span class="PartAdded">def</span></li></ul></span></span>
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));

				let promptListUL = container.children().first();
				this.isTrue(promptListUL.hasClass('list'));
				this.isTrue(promptListUL.length > 0);
				this.areIdentical("UL", promptListUL[0].tagName);
				let promptListItem = promptListUL.children().first();
				this.isTrue(promptListItem.length > 0);
				this.areIdentical("LI", promptListItem[0].tagName);
				this.isTrue(promptListItem.hasClass('paragraph'));
				this.isTrue(promptListItem.hasClass('paragraphList'));
				this.isFalse(promptListItem.hasClass('NoParts'));

				let fieldDisplay = promptListItem.children().first();
				this.isTrue(fieldDisplay.hasClass('partRemoved'));
				this.areIdentical('a', fieldDisplay.text());
				fieldDisplay = promptListItem.children(':nth-child(2)').first();
				this.areIdentical('bc', fieldDisplay.text());
				fieldDisplay = promptListItem.children(':nth-child(3)').first();
				this.isTrue(fieldDisplay.hasClass('partAdded'));
				this.areIdentical('def', fieldDisplay.text());

			}

			public promptListDiffField_setValueTwoLines_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.promptListDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bc\ndef";
				let part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				let part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				let part3 = new VersionDifferences.StringPart();
				part3.Action = "lf";
				part3.Text = "";
				testValue.Parts.push(part3);
				let part4 = new VersionDifferences.StringPart();
				part4.Action = "add";
				part4.Text = "def";
				testValue.Parts.push(part4);
				element.promptListDiffField('setValue', testValue);

				this.isTrue(element.hasClass('promptList'));
				let container = element.children().first();

			// <span class="diffResult Property Field ValueHolding FreeFormString promptList"><span class="Changed"><ul class="list"><li class="paragraph paragraphList"><span class="PartRemoved">a</span><span>bc</span></li><li class="paragraph paragraphList"><span class="PartAdded">def</span></li></ul></span></span>
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let promptListUL = container.children().first();
				this.isTrue(promptListUL.hasClass('list'));
				this.isTrue(promptListUL.length > 0);
				this.areIdentical("UL", promptListUL[0].tagName);
				this.areIdentical(2, promptListUL.children().length);

				let promptListItem = promptListUL.children().first();
				this.isTrue(promptListItem.length > 0);
				this.areIdentical("LI", promptListItem[0].tagName);
				this.isTrue(promptListItem.hasClass('paragraph'));
				this.isTrue(promptListItem.hasClass('paragraphList'));
				this.isFalse(promptListItem.hasClass('NoParts'));

				let fieldDisplay = promptListItem.children().first();
				this.isTrue(fieldDisplay.hasClass('partRemoved'));
				this.areIdentical('a', fieldDisplay.text());
				fieldDisplay = promptListItem.children(':nth-child(2)').first();
				this.areIdentical('bc', fieldDisplay.text());
				fieldDisplay = promptListItem.children(':nth-child(3)').first();

				let promptListItem2 = promptListUL.children(':nth-child(2)').first();
				this.isTrue(promptListItem2.length > 0);
				this.areIdentical("LI", promptListItem2[0].tagName);
				this.isTrue(promptListItem2.hasClass('paragraph'));
				this.isTrue(promptListItem2.hasClass('paragraphList'));
				this.isFalse(promptListItem2.hasClass('NoParts'));
				fieldDisplay = promptListItem2.children().first();
				this.isTrue(fieldDisplay.hasClass('partAdded'));
				this.areIdentical('def', fieldDisplay.text());

			}
			public promptListDiffField_setValueTwice_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.promptListDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bcdef";
				let part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				let part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				let part3 = new VersionDifferences.StringPart();
				part3.Action = "add";
				part3.Text = "def";
				testValue.Parts.push(part3);
				element.promptListDiffField('setValue', testValue);

				testValue = new VersionDifferences.FreeFormStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "bcxyz";
				part1 = new VersionDifferences.StringPart();
				part1.Action = "del";
				part1.Text = "a";
				testValue.Parts.push(part1);
				part2 = new VersionDifferences.StringPart();
				part2.Action = "nc";
				part2.Text = "bc";
				testValue.Parts.push(part2);
				part3 = new VersionDifferences.StringPart();
				part3.Action = "add";
				part3.Text = "xyz";
				testValue.Parts.push(part3);
				element.promptListDiffField('setValue', testValue);

				this.isTrue(element.hasClass('promptList'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));

				let promptListUL = container.children().first();
				this.isTrue(promptListUL.hasClass('list'));
				this.isTrue(promptListUL.length > 0);
				this.areIdentical("UL", promptListUL[0].tagName);
				let promptListItem = promptListUL.children().first();
				this.isTrue(promptListItem.length > 0);
				this.areIdentical("LI", promptListItem[0].tagName);
				this.isTrue(promptListItem.hasClass('paragraph'));
				this.isTrue(promptListItem.hasClass('paragraphList'));
				this.isFalse(promptListItem.hasClass('NoParts'));

				let fieldDisplay = promptListItem.children().first();
				this.isTrue(fieldDisplay.hasClass('partRemoved'));
				this.areIdentical('a', fieldDisplay.text());
				fieldDisplay = promptListItem.children(':nth-child(2)').first();
				this.areIdentical('bc', fieldDisplay.text());
				fieldDisplay = promptListItem.children(':nth-child(3)').first();
				this.isTrue(fieldDisplay.hasClass('partAdded'));
				this.areIdentical('xyz', fieldDisplay.text());

			}

// --- inputEditorDiffField -------------------------------------------
			public inputEditorDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(Declarations.StyleName.InputEditor, 
						VersionDifferences.IntegerDifferenceResult)));
			}

			public inputEditorDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.inputEditorDiffField({}));
				this.isTrue(element['inputEditorDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.inputEditorDiffField('instance'));
				this.isTrue(element.hasClass('integer'));
				this.isTrue(element.hasClass('inputEditor'));

			// empty html
				this.areIdentical("", element.html());
			}

			public inputEditorDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.inputEditorDiffField({ 'DiffSide': Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.IntegerDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = 1000;
				testValue.Revision = 2000;
				element.inputEditorDiffField('setValue', testValue);

				this.isTrue(element.hasClass('integer'));
				this.isTrue(element.hasClass('inputEditor'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("1000", container.html());
			}

			public inputEditorDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.inputEditorDiffField({ 'DiffSide': Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.IntegerDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = 1000;
				testValue.Revision = 2000;
				element.inputEditorDiffField('setValue', testValue);

				this.isTrue(element.hasClass('integer'));
				this.isTrue(element.hasClass('inputEditor'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("2000", container.html());
			}
// --- DropdownDiffField ------------------------------------------------------------

			public dropdownDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, 
						VersionDifferences.EnumeratedStringDifferenceResult)));
			}

			public dropdownDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.dropdownDiffField({}));
				this.isTrue(element['dropdownDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.dropdownDiffField('instance'));
				this.isTrue(element.hasClass('dropdown'));

			// empty html
				this.areIdentical("&nbsp;", element.html());
			}

			public dropdownDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.dropdownDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.dropdownDiffField('setValue', testValue);

				this.isTrue(element.hasClass('dropdown'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("abc", container.html());
			}

			public dropdownDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.dropdownDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.dropdownDiffField('setValue', testValue);

				this.isTrue(element.hasClass('dropdown'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());
			}

			public dropdownDiffField_setValueTwice()
			{
				let element = $('<div>').addClass('parent');
				element.dropdownDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.dropdownDiffField('setValue', testValue);

				this.isTrue(element.hasClass('dropdown'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());

				testValue.Revision = "!!!";
				element.dropdownDiffField('setValue', testValue);
				container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("!!!", container.html());
			}

// --- DefinitionDiffField ------------------------------------------------------------
			public definitionDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Definition, 
						VersionDifferences.EnumeratedStringDifferenceResult)));
			}

			public definitionDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.definitionDiffField({}));
				this.isTrue(element['definitionDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.definitionDiffField('instance'));
				this.isTrue(element.hasClass('definition'));

			// empty html
				this.areIdentical("&nbsp;", element.html());
			}

			public definitionDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.definitionDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.DefinitionNameDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.definitionDiffField('setValue', testValue);

				this.isTrue(element.hasClass('definition'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("abc", container.html());
			}

			public definitionDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.definitionDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.DefinitionNameDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.definitionDiffField('setValue', testValue);

				this.isTrue(element.hasClass('definition'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());
			}

			public definitionDiffField_setValueTwice()
			{
				let element = $('<div>').addClass('parent');
				element.definitionDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.DefinitionNameDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.definitionDiffField('setValue', testValue);

				this.isTrue(element.hasClass('definition'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());

				testValue.Revision = "!!!";
				element.definitionDiffField('setValue', testValue);
				container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("!!!", container.html());
			}

// --- TimeDiffField ------------------------------------------------------------
			public timeDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Time, 
						VersionDifferences.EnumeratedStringDifferenceResult)));
			}


			public timeDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.timeDiffField({}));
				this.isTrue(element['timeDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.timeDiffField('instance'));
				this.isTrue(element.hasClass('time'));

			// empty html
				this.areIdentical("&nbsp;", element.html());
			}

			public timeDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.timeDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.timeDiffField('setValue', testValue);

				this.isTrue(element.hasClass('time'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("abc", container.html());
			}

			public timeDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.timeDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.timeDiffField('setValue', testValue);

				this.isTrue(element.hasClass('time'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());
			}

			public timeDiffField_setValueTwice()
			{
				let element = $('<div>').addClass('parent');
				element.timeDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.timeDiffField('setValue', testValue);

				this.isTrue(element.hasClass('time'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());

				testValue.Revision = "!!!";
				element.timeDiffField('setValue', testValue);
				container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("!!!", container.html());
			}

// --- TransferLabelDiffField ------------------------------------------------------------
			public transferLabelDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(Declarations.StyleName.TransferLabel, 
						VersionDifferences.EnumeratedStringDifferenceResult)));
			}

			public transferLabelDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.transferLabelDiffField({}));
				this.isTrue(element['transferLabelDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.transferLabelDiffField('instance'));
				this.isTrue(element.hasClass('transferLabel'));

			// empty html
				this.areIdentical("&nbsp;", element.html());
			}

			public transferLabelDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.transferLabelDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.transferLabelDiffField('setValue', testValue);

				this.isTrue(element.hasClass('transferLabel'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("abc", container.html());
			}

			public transferLabelDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.transferLabelDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.transferLabelDiffField('setValue', testValue);

				this.isTrue(element.hasClass('transferLabel'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());
			}

			public transferLabelDiffField_setValueTwice()
			{
				let element = $('<div>').addClass('parent');
				element.transferLabelDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.transferLabelDiffField('setValue', testValue);

				this.isTrue(element.hasClass('transferLabel'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());

				testValue.Revision = "!!!";
				element.transferLabelDiffField('setValue', testValue);
				container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("!!!", container.html());
			}
// --- ParagraphDiffField ------------------------------------------------------------

			public paragraphDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Paragraph, 
						VersionDifferences.EnumeratedStringDifferenceResult)));
			}

			public paragraphDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.paragraphDiffField({}));
				this.isTrue(element['paragraphDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.paragraphDiffField('instance'));
				this.isTrue(element.hasClass('paragraph'));

			// empty html
				this.areIdentical("&nbsp;", element.html());
			}

			public paragraphDiffField_setValue_Original()
			{
				let element = $('<div>').addClass('parent');
				element.paragraphDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Original });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.paragraphDiffField('setValue', testValue);

				this.isTrue(element.hasClass('paragraph'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("abc", container.html());
			}

			public paragraphDiffField_setValue_Revision()
			{
				let element = $('<div>').addClass('parent');
				element.paragraphDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.paragraphDiffField('setValue', testValue);

				this.isTrue(element.hasClass('paragraph'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());
			}

			public paragraphDiffField_setValueTwice()
			{
				let element = $('<div>').addClass('parent');
				element.paragraphDiffField({ DiffSide: Declarations.VersionDifferences.DiffSide.Revision });

				let testValue = new VersionDifferences.EnumeratedStringDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = "abc";
				testValue.Revision = "def";
				element.paragraphDiffField('setValue', testValue);

				this.isTrue(element.hasClass('paragraph'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("def", container.html());

				testValue.Revision = "!!!";
				element.paragraphDiffField('setValue', testValue);
				container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isTrue(container.hasClass('changed'));
				this.areIdentical("!!!", container.html());
			}

// --- ListOfStringsDiffField ------------------------------------------------------------

			public listOfStringsDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.ListOfStringsDifferenceResult)));
			}

			public listOfStringsDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.listOfStringsDiffField({}));
				this.isTrue(element['listOfStringsDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.listOfStringsDiffField('instance'));
				this.isTrue(element.hasClass('listOfStrings'));

	//Style: ListOfStringsStyle.List,
	//Separator: '; ',
	//LastSeparator: ' and ',
	//ContainerClass: null,
	//ValueClass: null,
	//SeparatorClass: null

				this.areIdentical(Widget.ListOfStringsDiffField.ListOfStringsStyle.List, 
					element.listOfStringsDiffField('option', 'Style'));
				this.areIdentical('; ', element.listOfStringsDiffField('option', 'Separator'));
				this.areIdentical(' and ', element.listOfStringsDiffField('option', 'LastSeparator'));
				this.isNull(element.listOfStringsDiffField('option', 'ContainerClass'));
				this.isNull(element.listOfStringsDiffField('option', 'ValueClass'));
				this.isNull(element.listOfStringsDiffField('option', 'SeparatorClass'));

			// empty html
				this.areIdentical("", element.html());
			}

			public listOfStringsDiffField_setValue_EmptyList_ParagraphStyle()
			{
				let element = $('<div>').addClass('parent');
				element.listOfStringsDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
					Style: Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph
				});
				this.areIdentical(Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph, 
					element.listOfStringsDiffField('option', 'Style'));

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = [];
				testValue.Revision = [];
				element.listOfStringsDiffField('setValue', testValue);

				this.isTrue(element.hasClass('listOfStrings'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.areIdentical(0, valueContainer.children().length);
				this.areIdentical('', valueContainer.html());

			}

			public listOfStringsDiffField_setValue_OneString_ParagraphStyle()
			{
				let element = $('<div>').addClass('parent');
				element.listOfStringsDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
					Style: Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph
				});
				this.areIdentical(Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph, 
					element.listOfStringsDiffField('option', 'Style'));

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = ["OLD1"];
				testValue.Revision = ["NEW1"];
				element.listOfStringsDiffField('setValue', testValue);

				this.isTrue(element.hasClass('listOfStrings'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.areIdentical(1, valueContainer.children().length);
				let valueDetails = valueContainer.children().first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD1", valueDetails.html());

			}

			public listOfStringsDiffField_setValue_TwoStrings_ParagraphStyle()
			{
				let element = $('<div>').addClass('parent');
				element.listOfStringsDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
					Style: Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph
				});
				this.areIdentical(Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph, 
					element.listOfStringsDiffField('option', 'Style'));

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = ["OLD1", "OLD2"];
				testValue.Revision = ["NEW1", "NEW2"];
				element.listOfStringsDiffField('setValue', testValue);

				this.isTrue(element.hasClass('listOfStrings'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.areIdentical(3, valueContainer.children().length);
				let valueDetails = valueContainer.children().first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD1", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(2)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('separator'));
				this.areIdentical(" and ", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(3)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD2", valueDetails.html());

			}

			public listOfStringsDiffField_setValue_ThreeStrings_ParagraphStyle()
			{
				let element = $('<div>').addClass('parent');
				element.listOfStringsDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
					Style: Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph
				});

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = ["OLD1", "OLD2", "OLD3"];
				testValue.Revision = ["NEW1", "NEW2", "NEW3"];
				element.listOfStringsDiffField('setValue', testValue);

				this.isTrue(element.hasClass('listOfStrings'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.areIdentical(5, valueContainer.children().length);
				let valueDetails = valueContainer.children().first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD1", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(2)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('separator'));
				this.areIdentical("; ", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(3)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD2", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(4)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('separator'));
				this.areIdentical(" and ", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(5)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD3", valueDetails.html());

			}

			public listOfStringsDiffField_setValue_ParagraphStyle_AllOptionsApplied()
			{
				let element = $('<div>').addClass('parent');
				element.listOfStringsDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
					Style: Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph,
					Separator: ' - ',
					LastSeparator: ' = ',
					ContainerClass: 'CONTAINER',
					ValueClass: 'VALUE',
					SeparatorClass: 'SEPARATOR'
				});
				this.areIdentical(Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph, 
					element.listOfStringsDiffField('option', 'Style'));
				this.areIdentical(' - ', element.listOfStringsDiffField('option', 'Separator'));
				this.areIdentical(' = ', element.listOfStringsDiffField('option', 'LastSeparator'));
				this.areIdentical('CONTAINER', element.listOfStringsDiffField('option', 'ContainerClass'));
				this.areIdentical('VALUE', element.listOfStringsDiffField('option', 'ValueClass'));
				this.areIdentical('SEPARATOR', element.listOfStringsDiffField('option', 'SeparatorClass'));

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = ["OLD1", "OLD2", "OLD3"];
				testValue.Revision = ["NEW1", "NEW2", "NEW3"];
				element.listOfStringsDiffField('setValue', testValue);

				this.isTrue(element.hasClass('listOfStrings'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.isTrue(valueContainer.hasClass('CONTAINER'));
				this.areIdentical(5, valueContainer.children().length);
				let valueDetails = valueContainer.children().first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('VALUE'));
				this.areIdentical("OLD1", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(2)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('SEPARATOR'));
				this.areIdentical(" - ", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(3)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('VALUE'));
				this.areIdentical("OLD2", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(4)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('SEPARATOR'));
				this.areIdentical(" = ", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(5)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('VALUE'));
				this.areIdentical("OLD3", valueDetails.html());

			}

			public listOfStringsDiffField_setValue_EmptyList_ListStyle()
			{
				let element = $('<div>').addClass('parent');
				element.listOfStringsDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
					Style: Widget.ListOfStringsDiffField.ListOfStringsStyle.List
				});

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = [];
				testValue.Revision = [];
				element.listOfStringsDiffField('setValue', testValue);

				this.isTrue(element.hasClass('listOfStrings'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.areIdentical("UL", valueContainer[0].tagName);
				this.areIdentical(0, valueContainer.children().length);

			}

			public listOfStringsDiffField_setValue_OneStrings_ListStyle()
			{
				let element = $('<div>').addClass('parent');
				element.listOfStringsDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
					Style: Widget.ListOfStringsDiffField.ListOfStringsStyle.List
				});

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = ["OLD1"];
				testValue.Revision = ["NEW1"];
				element.listOfStringsDiffField('setValue', testValue);

				this.isTrue(element.hasClass('listOfStrings'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.areIdentical("UL", valueContainer[0].tagName);
				this.areIdentical(1, valueContainer.children().length);
				let valueDetails = valueContainer.children().first();
				this.areIdentical('LI', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD1", valueDetails.html());

			}

			public listOfStringsDiffField_setValue_ThreeStrings_ListStyle()
			{
				let element = $('<div>').addClass('parent');
				element.listOfStringsDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
					Style: Widget.ListOfStringsDiffField.ListOfStringsStyle.List
				});

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = ["OLD1", "OLD2", "OLD3"];
				testValue.Revision = ["NEW1", "NEW2", "NEW3"];
				element.listOfStringsDiffField('setValue', testValue);

				this.isTrue(element.hasClass('listOfStrings'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.areIdentical("UL", valueContainer[0].tagName);
				this.areIdentical(3, valueContainer.children().length);
				let valueDetails = valueContainer.children().first();
				this.areIdentical('LI', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD1", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(2)").first();
				this.areIdentical('LI', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD2", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(3)").first();
				this.areIdentical('LI', valueDetails[0].tagName);
//				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD3", valueDetails.html());

			}

			public listOfStringsDiffField_setValue_ListStyle_AllOptionsApplied()
			{
				let element = $('<div>').addClass('parent');
				element.listOfStringsDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
					Style: Widget.ListOfStringsDiffField.ListOfStringsStyle.List,
					Separator: ' - ',
					LastSeparator: ' = ',
					ContainerClass: 'CONTAINER',
					ValueClass: 'VALUE',
					SeparatorClass: 'SEPARATOR'
				});
				this.areIdentical(Widget.ListOfStringsDiffField.ListOfStringsStyle.List, 
					element.listOfStringsDiffField('option', 'Style'));
				this.areIdentical(' - ', element.listOfStringsDiffField('option', 'Separator'));
				this.areIdentical(' = ', element.listOfStringsDiffField('option', 'LastSeparator'));
				this.areIdentical('CONTAINER', element.listOfStringsDiffField('option', 'ContainerClass'));
				this.areIdentical('VALUE', element.listOfStringsDiffField('option', 'ValueClass'));
				this.areIdentical('SEPARATOR', element.listOfStringsDiffField('option', 'SeparatorClass'));

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = ["OLD1", "OLD2", "OLD3"];
				testValue.Revision = ["NEW1", "NEW2", "NEW3"];
				element.listOfStringsDiffField('setValue', testValue);

				this.isTrue(element.hasClass('listOfStrings'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.areIdentical("UL", valueContainer[0].tagName);
				this.isTrue(valueContainer.hasClass('CONTAINER'));
				this.areIdentical(3, valueContainer.children().length);
				let valueDetails = valueContainer.children().first();
				this.areIdentical('LI', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('VALUE'));
				this.areIdentical("OLD1", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(2)").first();
				this.areIdentical('LI', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('VALUE'));
				this.areIdentical("OLD2", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(3)").first();
				this.areIdentical('LI', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('VALUE'));
				this.areIdentical("OLD3", valueDetails.html());

			}
// --- dropdownEnumeratedTypeDiffField -------------------------------------------

			public dropdownEnumeratedTypeDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, 
						VersionDifferences.EnumeratedTypeDifferenceResult)));
			}

			public dropdownEnumeratedTypeDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.dropdownEnumeratedTypeDiffField({}));
				this.isTrue(element['dropdownEnumeratedTypeDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.dropdownEnumeratedTypeDiffField('instance'));
				this.isTrue(element.hasClass('dropdown'));
				this.isNull(element.dropdownEnumeratedTypeDiffField('option', 'EnumValues'));
				this.isNull(element.dropdownEnumeratedTypeDiffField('option', 'EnumTypeName'));
				this.isNotNull(element.dropdownEnumeratedTypeDiffField('option', 'ThemeNames'));
				this.areIdentical(2, element.dropdownEnumeratedTypeDiffField('option', 'ThemeNames').length);
				this.areIdentical(Declarations.ThemeName.FriendlyNames, element.dropdownEnumeratedTypeDiffField('option', 'ThemeNames')[0]);
				this.areIdentical(Declarations.ThemeName.Default, element.dropdownEnumeratedTypeDiffField('option', 'ThemeNames')[1]);

			// empty html
				this.areIdentical("", element.html());
			}

			public dropdownEnumeratedTypeDiffField_create_withFactoryAndLocalEnumName()
			{
				let enumValues = <Factories.EnumTypeMap>{
							0: 'Zero',
							1: 'One',
							2: 'Two'
						};
				let factory = new Factories.EnumTypeMapsFactory();
				factory.register(Declarations.ThemeName.Default, 'enumValues', enumValues);
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.dropdownEnumeratedTypeDiffField({
					EnumTypeMapsFactory: factory,
					EnumTypeName: 'enumValues',
					EnumValues: null
				}));
				this.isTrue(element['dropdownEnumeratedTypeDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.dropdownEnumeratedTypeDiffField('instance'));
				this.isTrue(element.hasClass('dropdown'));
				this.areIdentical(enumValues, element.dropdownEnumeratedTypeDiffField('option', 'EnumValues'));
				
			// empty html
				this.areIdentical("", element.html());
			}

			public dropdownEnumeratedTypeDiffField_setValue_SeveralChanges()
			{
				let enumValues = {
							0: 'Zero',
							1: 'One',
							2: 'Two'
						};
				let element = $('<div>').addClass('parent');
				element.dropdownEnumeratedTypeDiffField(
					{ 
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original,
						'EnumValues': enumValues
					});

				let testValue = new VersionDifferences.EnumeratedTypeDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = 0;
				testValue.Revision = 1;
				element.dropdownEnumeratedTypeDiffField('setValue', testValue);

				this.isTrue(element.hasClass('dropdown'));
				let container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("Zero", container.html());
				testValue.Original = 2;
				element.dropdownEnumeratedTypeDiffField('setValue', testValue);
				this.isTrue(element.hasClass('dropdown'));
				container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("Two", container.html());

				// as a number not in EnumValues
				testValue.Original = 2000;
				element.dropdownEnumeratedTypeDiffField('setValue', testValue);
				this.isTrue(element.hasClass('dropdown'));
				container = element.children().first();
				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				this.areIdentical("2000", container.html());
			}

// --- ConditionValuesDiffField ------------------------------------------------------------

			public conditionValuesDiffField_confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.ListOfStringsDifferenceResult)));
			}

			public conditionValuesDiffField_create()
			{
				let element = $('<div>').addClass('parent');
				this.doesNotThrow(()=> element.conditionValuesDiffField({}));
				this.isTrue(element['conditionValuesDiffField'] !== undefined);
				this.isNotNullOrUndefined(element.conditionValuesDiffField('instance'));
				this.isTrue(element.hasClass('conditionValues'));

	//Style: ListOfStringsStyle.Paragraph,
	//Separator: ' OR ',
	//LastSeparator: ' OR ',
	//ContainerClass: null,
	//ValueClass: 'combobox',
	//SeparatorClass: 'separator'

				this.areIdentical(Widget.ListOfStringsDiffField.ListOfStringsStyle.Paragraph, 
					element.conditionValuesDiffField('option', 'Style'));
				this.areIdentical(' OR ', element.conditionValuesDiffField('option', 'Separator'));
				this.areIdentical(' OR ', element.conditionValuesDiffField('option', 'LastSeparator'));
				this.isNull(element.conditionValuesDiffField('option', 'ContainerClass'));
				this.areIdentical('combobox', element.conditionValuesDiffField('option', 'ValueClass'));
				this.areIdentical('separator', element.conditionValuesDiffField('option', 'SeparatorClass'));

			// empty html
				this.areIdentical("", element.html());
			}

			public conditionValuesDiffField_setValue()
			{
				let element = $('<div>').addClass('parent');
				element.conditionValuesDiffField(
				{ 
					DiffSide: Declarations.VersionDifferences.DiffSide.Original,
				});

				let testValue = new VersionDifferences.ListOfStringsDifferenceResult();
				testValue.DifferenceType = VersionDifferences.DifferenceType.Changed;
				testValue.Original = ["OLD1", "OLD2", "OLD3"];
				testValue.Revision = ["NEW1", "NEW2", "NEW3"];
				element.conditionValuesDiffField('setValue', testValue);

				this.isTrue(element.hasClass('conditionValues'));
				let container = element.children().first();

				this.areIdentical("SPAN", container[0].tagName);
				this.isFalse(container.hasClass('changed'));
				let valueContainer = container.children().first();
				this.areIdentical(5, valueContainer.children().length);
				let valueDetails = valueContainer.children().first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD1", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(2)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('separator'));
				this.areIdentical(" OR ", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(3)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD2", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(4)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('separator'));
				this.areIdentical(" OR ", valueDetails.html());
				valueDetails = valueContainer.children(":nth-child(5)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD3", valueDetails.html());

			}

			//!!PENDING: tagsDiffField
			//!!PENDING: questionLabelDiffField
			//!!PENDING: indicatorDiffField 
			//!!PENDING: languageDiffField 
		}
	}
}

