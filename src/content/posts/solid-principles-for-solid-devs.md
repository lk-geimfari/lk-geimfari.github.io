---
title: "SOLID Principles Without the Religious Fanaticism"
topic: Design principles
date: 2023-08-04
description: "How do you add a payment gateway without changing the payment processor? Five Python refactorings show what each SOLID principle looks like in practice."
published: true
starred: true
---


Let me guess. You were browsing job listings on LinkedIn, saw one that required an understanding of
**SOLID** principles, and decided to Google what the heck SOLID is. You've come to the right place.

I'm not here to preach the gospel of SOLID. I just want to explain what it is and how it works.
Whether you use these principles in your own work is up to you. By the end, you'll at least know
what you're frothing at the mouth about, whichever side you're on.

## Definition

In short, **SOLID** is a set of five principles of object-oriented design focused on making software more modular,
maintainable, and scalable.

Each letter in **SOLID** stands for a design principle.

- **S** - Single Responsibility Principle (SRP)
- **O** - Open/Closed Principle (OCP)
- **L** - Liskov Substitution Principle (LSP)
- **I** - Interface Segregation Principle (ISP)
- **D** - Dependency Inversion Principle (DIP)

Let's examine each of these principles separately.

## Single Responsibility Principle

The Single Responsibility Principle (SRP) states that a class should have only one reason to change.
Giving each class a single responsibility makes it easier to understand and maintain.

Let's start with some code that violates the *SRP*.

```python
class User:
    def __init__(self, name: str, email: str, password: str) -> None:
        self.name = name
        self.email = email
        self.password = password

    def login(self) -> None:
        print(f"Logging in user: {self}")

    def logout(self) -> None:
        print(f"Logging out user: {self}")

    def send_notification(self, message) -> None:
        print(f"Sending notification to {self}: {message}")

    def serialize(self) -> None:
        print(f"Serializing user: {self}")
```

The `User` class violates the *SRP* because it has several responsibilities.

- Storing user information
- Authenticating users
- Sending notifications
- Serializing users

A change to any one of these responsibilities could affect the entire `User` class.
For instance, updating the way we send notifications could break the login code.

To follow the *SRP*, we can give each responsibility its own class. The `User` class can store user information,
while `Authentication`, `NotificationSender`, and `UserSerializer` handle the other tasks.

Here's an example of how we can refactor the `User` class to adhere to the *SRP*:

```python
class User:
    def __init__(self, name: str, email: str, password: str) -> None:
        self.name = name
        self.email = email
        self.password = password

    def __str__(self) -> str:
        return f"{self.name} <{self.email}>"

    def __repr__(self) -> str:
        return f"User('{self.email}')"


class UserSerializer:
    def __init__(self, user: User) -> None:
        self.user = user

    def serialize(self) -> None:
        print(f"Serializing user: {self.user}")


class Authentication:
    def login(self, user: User) -> None:
        print(f"Logging in user: {user}")

    def logout(self, user) -> None:
        print(f"Logging out user: {user}")


class NotificationSender:
    def send_notification(self, user: User, message: str) -> None:
        print(f"Sending notification to {user}: {message}")


if __name__ == "__main__":
    user = User(
        "Winston Churchill",
        "winston@churchill.uk",
        "we-shall-fight"
    )

    # Authentication
    auth = Authentication()
    auth.login(user)
    auth.logout(user)

    # Notification
    notification_sender = NotificationSender()
    notification_sender.send_notification(
        user, "Beware of the German U-boats!",
    )

    # Serialization
    user_serializer = UserSerializer(user)
    user_serializer.serialize()
```

That's pretty clear, so I have nothing more to add here.

## Open/Closed Principle

The Open/Closed Principle (OCP) states that a class should be open for extension but closed for modification. This means
that we should be able to add new functionality to a class without changing its existing code.

Let's look at an example that violates the *OCP*.

```python
class NotificationService:
    def __init__(self, notification: str) -> None:
        self.notification = notification

    def send_notification(self, message: str) -> None:
        if self.notification == "email":
            print(f"Sending email with message: {message}")
        elif self.notification == "push":
            print(f"Sending SMS with message: {message}")
        elif self.notification == "slack":
            print(f"Sending whatsapp with message: {message}")


if __name__ == "__main__":
    notification_service = NotificationService("slack")
    notification_service.send_notification("Hello World")
```

This code violates the *OCP* because the `NotificationService` class is not closed for modification. If we want to
add a new notification method, we have to modify the existing code in the `send_notification` method.

Let's modify the code to follow the *OCP*.

```python
import abc


class Notification(abc.ABC):

    @abc.abstractmethod
    def send(self, message: str) -> None:
        raise NotImplementedError


class PushNotification(Notification):
    def send(self, message: str) -> None:
        print("Sending push notification...")


class EmailNotification(Notification):
    def send(self, message: str) -> None:
        print("Sending email notification...")


class SlackNotification(Notification):
    def send(self, message: str) -> None:
        print("Sending slack notification...")


class NotificationService:
    def __init__(self, notification: Notification) -> None:
        self.notification = notification

    def send_notification(self, message: str) -> None:
        self.notification.send(message)


if __name__ == "__main__":
    notification_service = NotificationService(SlackNotification())
    notification_service.send_notification("German U-boats spotted!")
```

Now we can add a notification method without changing `NotificationService`. For instance, to support SMS,
we can create an `SMSNotification` class that extends `Notification` and implements `send`.

## Liskov Substitution Principle

The LSP states that a subclass should be substitutable for its superclass without changing the correctness of the
program. In other words, if we replace an instance of a superclass with an instance of its subclass, the program should
still behave as expected.

Let's look at an example that violates the *LSP*.

```python
import abc


class ICharacter(abc.ABC):
    @abc.abstractmethod
    def greet(self) -> None:
        raise NotImplementedError


class Human(ICharacter):
    def greet(self) -> None:
        print("Hello, I am a human")


class Polish(Human):
    def greet(self) -> None:
        print("Dzień dobry, kurwa!")


class French(Human):
    def greet(self) -> None:
        print("Bonjour!")


class German(Human):
    def greet(self) -> None:
        raise RuntimeError("Nien!")
```

The `German` class is a subclass of `Human`, but it violates the *LSP*. A `Human` can greet someone,
whereas a `German` in this example can't. Code that calls `greet` on a `Human` may therefore fail
when it receives a `German` instance.

Let's refactor the code to follow the *LSP*.

```python
import abc


class ICharacter(abc.ABC):
    @abc.abstractmethod
    def greet(self) -> None:
        raise NotImplementedError


class Human(ICharacter):
    def greet(self) -> None:
        print("Hello, I am a human")


class Polish(Human):
    def greet(self) -> None:
        print("Dzień dobry, kurwa!")


class French(Human):
    def greet(self) -> None:
        print("Bonjour!")


class German(Human):
    def greet(self) -> None:
        print("Hallo!")
```

## Interface Segregation Principle

The Interface Segregation Principle (ISP) states that a class shouldn't be forced to depend on methods it does not use.
In other words, we should split large interfaces into smaller ones tailored to the needs of each class.

Let's look at an example that violates the *ISP*.

```python
import abc


class ICharacter(abc.ABC):
    @abc.abstractmethod
    def attack(self) -> None:
        raise NotImplementedError

    @abc.abstractmethod
    def walk(self) -> None:
        raise NotImplementedError

    @abc.abstractmethod
    def pull_out_rpg(self) -> None:
        raise NotImplementedError


class Warrior(ICharacter):
    def attack(self) -> None:
        print("Warrior is attacking")

    def walk(self) -> None:
        print("Warrior is walking")

    def pull_out_rpg(self) -> None:
        print("Pulling out motherfucking RPG-7")


class Civilian(ICharacter):

    def pull_out_rpg(self) -> None:
        # Jesus Christ, what kind of civilian is this? 
        # Where the hell did this bastard get a thermoboric RPG shell?
        print("Pulling out motherfucking RPG-7 with thermobaric shell")

    def attack(self) -> None:
        # Why the hell would a civilian attack?
        print("Civilian is attacking")

    def walk(self) -> None:
        print("Civilian is walking")

```

In this example, we define an `ICharacter` interface that has three methods:

- ``attack()``
- ``walk()``
- ``pull_out_rpg()``

The two concrete classes, `Warrior` and `Civilian`, both implement `ICharacter`. Here's where we violate the *ISP*.
The interface forces `Civilian` to implement `attack` and `pull_out_rpg`, even though it may never need either method.

If we don't implement these methods in the `Civilian` class, we'll get an error:

```text
TypeError: Can't instantiate abstract class Civilian with abstract methods attack, pull_out_rpg
```

Let's split the interface into smaller ones so each class can implement just the methods it needs.

```python
import abc


class ICharacter(abc.ABC):

    @abc.abstractmethod
    def walk(self) -> None:
        raise NotImplementedError


class IWarrior(ICharacter):

    @abc.abstractmethod
    def attack(self) -> None:
        raise NotImplementedError

    @abc.abstractmethod
    def pull_out_rpg(self) -> None:
        raise NotImplementedError


class Warrior(IWarrior):
    def attack(self) -> None:
        print("Warrior is attacking")

    def walk(self) -> None:
        print("Warrior is walking")

    def pull_out_rpg(self) -> None:
        print("Pulling out motherfucking RPG-7")


class Civilian(ICharacter):

    def walk(self) -> None:
        print("Civilian is walking")
```

Now we no longer arm civilians with hand-held anti-tank grenade launchers, and the world is a little safer.

## Dependency Inversion Principle

The Dependency Inversion Principle (DIP) states that high-level classes should not depend on low-level classes. Instead,
both should depend on abstractions. Abstractions should not depend on details, but details should depend on
abstractions.

Let's look at a violation of the *DIP*.

```python
class StripePaymentGateway:
    def pay(self) -> None:
        print("Paying with Stripe")


class KlarnaPaymentGateway:
    def pay(self) -> None:
        print("Paying with Klarna")


class BitPayPaymentGateway:
    def pay(self) -> None:
        print("Paying with BitPay")


class PaymentProcessor:
    def __init__(self) -> None:
        self.stripe = StripePaymentGateway()
        self.klarna = KlarnaPaymentGateway()
        self.bitpay = BitPayPaymentGateway()

    def process_payment(self, payment_gateway: str) -> None:
        if payment_gateway == "stripe":
            self.stripe.pay()
        elif payment_gateway == "klarna":
            self.klarna.pay()
        elif payment_gateway == "bitpay":
            self.bitpay.pay()


if __name__ == "__main__":
    payment_processor = PaymentProcessor()
    payment_processor.process_payment('stripe')
    payment_processor.process_payment('klarna')
    payment_processor.process_payment('bitpay')
```

Here, `PaymentProcessor` depends directly on concrete payment gateway implementations.
This violates the *DIP* because a high-level class depends on low-level classes.
Adding a payment gateway requires changing `PaymentProcessor`, which could break existing code.

Let's refactor the payment processor to follow the *DIP*.

```python
import abc


class PaymentGateway(abc.ABC):
    @abc.abstractmethod
    def pay(self) -> None:
        raise NotImplementedError


class StripePaymentGateway(PaymentGateway):
    def pay(self) -> None:
        print("Paying with Stripe")


class KlarnaPaymentGateway(PaymentGateway):
    def pay(self) -> None:
        print("Paying with Klarna")


class BitPayPaymentGateway(PaymentGateway):
    def pay(self) -> None:
        print("Paying with BitPay")


class PaymentProcessor:
    def __init__(self, payment_gateway: PaymentGateway) -> None:
        self.payment_gateway = payment_gateway

    def pay(self) -> None:
        self.payment_gateway.pay()


if __name__ == "__main__":
    payment_processor = PaymentProcessor(StripePaymentGateway())
    payment_processor.pay()

    payment_processor = PaymentProcessor(KlarnaPaymentGateway())
    payment_processor.pay()

    payment_processor = PaymentProcessor(BitPayPaymentGateway())
    payment_processor.pay()
```

Now `PaymentProcessor` depends on the `PaymentGateway` abstraction. We can add as many gateways as we want without changing the processor itself.

## Conclusion

We've seen how the *SRP* helps us organize classes and how the *OCP* lets us extend existing code.
We used the *LSP* to make subclasses interchangeable with their parent classes and the *ISP* to keep interfaces
focused. We even had a bit of fun disarming civilians. Finally, we saw how the *DIP* can make code easier to reuse.

That's all for today. See you next time!

## Further Reading

- Robert C. Martin - Clean Architecture: A Craftsman's Guide to Software Structure and Design.

