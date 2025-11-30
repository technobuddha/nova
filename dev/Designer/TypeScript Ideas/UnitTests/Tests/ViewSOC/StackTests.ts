/// <reference path="../../../Scripts/ViewSOC/IStack.ts" />
/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../Mocks/MockMemberResolver.ts" />

namespace Tests
{

	export class StackTests extends tsUnit.TestClassExtended {
		public initialize()
		{
			let testItem = new viewSOC.Stack<number>();
			this.isNotNull(testItem.getArray());
			this.isArrayWithLength(testItem.getArray(), 0);
		}

		public push()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			this.isArrayWithLength(testItem.getArray(), 1);
			this.areIdentical(testItem.getArray()[0], 100);
		}

		public push3()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			testItem.push(200);
			testItem.push(300);
			this.isArrayWithLength(testItem.getArray(), 3);
			this.areIdentical(testItem.getArray()[0], 100);
			this.areIdentical(testItem.getArray()[1], 200);
			this.areIdentical(testItem.getArray()[2], 300);
		}

		public push_duplicates()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			testItem.push(100);
			testItem.push(100);
			this.isArrayWithLength(testItem.getArray(), 3);
			this.areIdentical(testItem.getArray()[0], 100);
			this.areIdentical(testItem.getArray()[1], 100);
			this.areIdentical(testItem.getArray()[2], 100);
		}

		public pop()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			testItem.push(200);
			testItem.push(300);
			let retrieved = testItem.pop();
			this.areIdentical(retrieved, 300);
			this.isArrayWithLength(testItem.getArray(), 2);
			this.areIdentical(testItem.getArray()[0], 100);
			this.areIdentical(testItem.getArray()[1], 200);
			retrieved = testItem.pop();
			this.areIdentical(retrieved, 200);
			this.isArrayWithLength(testItem.getArray(), 1);
			this.areIdentical(testItem.getArray()[0], 100);
			retrieved = testItem.pop();
			this.areIdentical(retrieved, 100);
			this.isArrayWithLength(testItem.getArray(), 0);
		}

		public pop_emptyStack()
		{
			let testItem = new viewSOC.Stack<number>();
			this.doesNotThrow(()=> testItem.pop());
			this.isNull(testItem.pop());
			this.isArrayWithLength(testItem.getArray(), 0);
		}

		public peek()
		{
			let testItem = new viewSOC.Stack<number>();
			this.isNull(testItem.pop());
			testItem.push(100);
			this.areIdentical(testItem.peek(), 100);
			testItem.push(200);
			this.areIdentical(testItem.peek(), 200);
			testItem.push(300);
			this.areIdentical(testItem.peek(), 300);
			this.areIdentical(testItem.peek(), 300);	// just prove it does not change after the call
		}

		public count()
		{
			let testItem = new viewSOC.Stack<number>();
			this.areIdentical(testItem.count(), 0);
			testItem.push(100);
			this.areIdentical(testItem.count(), 1);
			testItem.push(200);
			this.areIdentical(testItem.count(), 2);
		}

		public clear()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			testItem.push(200);
			testItem.push(300);
			testItem.clear();
			this.isArrayWithLength(testItem.getArray(), 0);
		}

		public forEach()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			testItem.push(200);
			testItem.push(300);

			let captured = [];
			testItem.forEach((item) => captured.push(item));
			this.areIdentical(captured.length, 3);
			this.areIdentical(captured[0], 300);
			this.areIdentical(captured[1], 200);
			this.areIdentical(captured[2], 100);
		}

		public first()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			testItem.push(200);
			testItem.push(300);

			let captured = [];
			let result = testItem.first((item) => item == 200);
			this.areIdentical(result, 200);
		}

		public first_notFound()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			testItem.push(200);
			testItem.push(300);

			let captured = [];
			let result = testItem.first((item) => item == 1000);
			this.isNull(result);
		}


		public firstNonNull_SecondItem()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			testItem.push(200);
			testItem.push(300);

			let captured = [];
			let result = testItem.firstNonNull((item) => (item == 200) ? item: null);
			this.areIdentical(result, 200);
		}

		public firstNonNull_ThirdItem()
		{
			let testItem = new viewSOC.Stack<number>();
			testItem.push(100);
			testItem.push(200);
			testItem.push(300);

			let captured = [];
			let result = testItem.firstNonNull((item) => (item == 300) ? item: null);
			this.areIdentical(result, 300);
		}

		public mixin()
		{
			viewSOC.mixin_Stack(StackForMixin);
			let testItem = new StackForMixin<string>();

			this.isFunction(testItem.count);
			this.areIdentical(testItem.count(), 0);
			this.isFunction(testItem.push);
			testItem.push("abc");
			this.areIdentical(testItem.count(), 1);
			this.isFunction(testItem.pop);
			let retrieved = testItem.pop();
			this.areIdentical(retrieved, "abc");
			this.areIdentical(testItem.count(), 0);
			testItem.push("def");
			this.areIdentical(testItem.count(), 1);
			this.isFunction(testItem.getArray);
			this.isArrayWithLength(testItem.getArray(), 1);
			this.isFunction(testItem.forEach);
			let counter = 0;
			testItem.forEach((item) => counter++);
			this.areIdentical(counter, 1);

			testItem.push("zyx");
			this.isFunction(testItem.first);
			this.areIdentical(testItem.first((item) => item === "zyx"), "zyx");
			this.areIdentical(testItem.first((item) => item === "def"), "def");
			this.isFunction(testItem.clear);
			testItem.clear();
			this.areIdentical(testItem.count(), 0);

		}
	}

	class StackForMixin<T> implements viewSOC.IStack<T>
	{
		public getArray(): Array<T> { return null; }
		public push(factory: T): void {}
		public pop() : T { return null; }
		public peek(): T { return null; }
		public count(): number { return null; }
		public clear(): void {}
		public first(fn: (item: T) => boolean) : T { return null; }
		public forEach(fn: (item: T) => void) : any { return null; }
		public firstNonNull(fn: (item: T) => any) : any { return null; }
	}
}