/// <reference path="../../../Scripts/ViewSOC/IList.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../Mocks/MockMemberResolver.ts" />

namespace Tests
{

	export class ListTests extends tsUnit.TestClassExtended {
		public initialize()
		{
			let testItem = new viewSOC.List<number>();
			this.isNotNull(testItem.getArray());
			this.isArrayWithLength(testItem.getArray(), 0);
		}

		public add()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			this.isArrayWithLength(testItem.getArray(), 1);
			this.areIdentical(testItem.getArray()[0], 100);
		}

		public add3()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);
			this.isArrayWithLength(testItem.getArray(), 3);
			this.areIdentical(testItem.getArray()[0], 100);
			this.areIdentical(testItem.getArray()[1], 200);
			this.areIdentical(testItem.getArray()[2], 300);
		}

		public add_duplicates()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(100);
			testItem.add(100);
			this.isArrayWithLength(testItem.getArray(), 3);
			this.areIdentical(testItem.getArray()[0], 100);
			this.areIdentical(testItem.getArray()[1], 100);
			this.areIdentical(testItem.getArray()[2], 100);
		}

		public remove()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);
			testItem.remove(100);
			this.isArrayWithLength(testItem.getArray(), 2);
			this.areIdentical(testItem.getArray()[0], 200);
			this.areIdentical(testItem.getArray()[1], 300);
			testItem.remove(300);
			this.isArrayWithLength(testItem.getArray(), 1);
			this.areIdentical(testItem.getArray()[0], 200);
			testItem.remove(200);
			this.isArrayWithLength(testItem.getArray(), 0);
		}

		public remove_emptyList()
		{
			let testItem = new viewSOC.List<number>();
			this.doesNotThrow(()=> testItem.remove(100) );
			this.isArrayWithLength(testItem.getArray(), 0);
		}

		public remove_notInList()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);
			this.doesNotThrow(()=> testItem.remove(1000));
			this.isArrayWithLength(testItem.getArray(), 3);
		}
		public count()
		{
			let testItem = new viewSOC.List<number>();
			this.areIdentical(testItem.count(), 0);
			testItem.add(100);
			this.areIdentical(testItem.count(), 1);
			testItem.add(200);
			this.areIdentical(testItem.count(), 2);
		}


		public indexOf()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);
			this.areIdentical(testItem.indexOf(100), 0);
			this.areIdentical(testItem.indexOf(200), 1);
			this.areIdentical(testItem.indexOf(300), 2);
			this.areIdentical(testItem.indexOf(1000), -1);
		}

		public at()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);
			this.doesNotThrow(()=> testItem.at(0));
			this.areIdentical(testItem.at(0), 100);
			this.doesNotThrow(()=> testItem.at(1));
			this.areIdentical(testItem.at(1), 200);
			this.doesNotThrow(()=> testItem.at(2));
			this.areIdentical(testItem.at(2), 300);
		}

		public at_OutOfRange_Fail()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);
			this.throws(()=> testItem.at(3));
			this.throws(()=> testItem.at(-1));
		}

		public clear()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);
			testItem.clear();
			this.isArrayWithLength(testItem.getArray(), 0);
		}

		public forEach()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);

			let captured = [];
			testItem.forEach((item) => captured.push(item));
			this.areIdentical(captured.length, 3);
			this.areIdentical(captured[0], 100);
			this.areIdentical(captured[1], 200);
			this.areIdentical(captured[2], 300);
		}

		public first()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);

			let captured = [];
			let result = testItem.first((item) => item == 200);
			this.areIdentical(result, 200);
		}

		public first_notFound()
		{
			let testItem = new viewSOC.List<number>();
			testItem.add(100);
			testItem.add(200);
			testItem.add(300);

			let captured = [];
			let result = testItem.first((item) => item == 1000);
			this.isNull(result);
		}


		public mixin()
		{
			viewSOC.mixin_List(ForMixin);
			let testItem = new ForMixin<string>();

			this.isFunction(testItem.count);
			this.areIdentical(testItem.count(), 0);
			this.isFunction(testItem.add);
			testItem.add("abc");
			this.areIdentical(testItem.count(), 1);
			this.isFunction(testItem.at);
			this.areIdentical(testItem.at(0), "abc");
			this.isFunction(testItem.indexOf);
			this.areIdentical(testItem.indexOf("abc"), 0);
			this.areIdentical(testItem.indexOf("x"), -1);
			this.isFunction(testItem.remove);
			testItem.remove("abc");
			this.areIdentical(testItem.count(), 0);
			testItem.add("def");
			this.areIdentical(testItem.count(), 1);
			this.isFunction(testItem.getArray);
			this.isArrayWithLength(testItem.getArray(), 1);
			this.isFunction(testItem.forEach);
			let counter = 0;
			testItem.forEach((item) => counter++);
			this.areIdentical(counter, 1);

			testItem.add("zyx");
			this.isFunction(testItem.first);
			this.areIdentical(testItem.first((item) => item === "zyx"), "zyx");
			this.areIdentical(testItem.first((item) => item === "def"), "def");
			this.isFunction(testItem.clear);
			testItem.clear();
			this.areIdentical(testItem.count(), 0);

		}

		public addRange_FromList()
		{
			let source = new viewSOC.List<number>();
			source.add(100);
			source.add(200);
			source.add(300);

			let testItem = new viewSOC.List<number>();
			testItem.addRange(source);
			this.areIdentical(3, testItem.count());
			this.areIdentical(100, testItem.at(0));
			this.areIdentical(200, testItem.at(1));
			this.areIdentical(300, testItem.at(2));
		}

		public addRange_FromArray()
		{
			let source = [100, 200, 300];

			let testItem = new viewSOC.List<number>();
			testItem.addRange(source);
			this.areIdentical(3, testItem.count());
			this.areIdentical(100, testItem.at(0));
			this.areIdentical(200, testItem.at(1));
			this.areIdentical(300, testItem.at(2));
		}

	}

	class ForMixin<T> implements viewSOC.IList<T>
	{
		getArray(): Array<T> { return null; }

		count(): number {return 0;}

		add(item: T) : void  { }

		addRange(items: viewSOC.IList<T>|Array<T>): void { }

		remove(item: T) : void { } 

		indexOf(item: T) : number  { return null; }

		at(index: number): T  { return null; }

		clear() { }

		forEach(iterator: (item) => void) : void { }

		first(iterator: (item) => boolean): T  { return null; }
	}
}