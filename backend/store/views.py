from decimal import Decimal

from django.db import transaction
from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status
from rest_framework.response import Response

from .models import Category, Product, Cart, CartItem, Order, OrderItem
from .serializers import (
    CartItemSerialzer,
    CartSerializer,
    CategorySerializer,
    ProductSerializer,
    RegisterSeralizer,
    UserSeralizer,
)


@api_view(['GET'])
def get_products(request):
    products = Product.objects.all()
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_product(request, pk):
    try:
        product = Product.objects.get(id=pk)
        serializer = ProductSerializer(
            product,
            context={'request': request}
        )
        return Response(serializer.data)

    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=404)


@api_view(['GET'])
def get_categories(request):
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart, created = Cart.objects.get_or_create(user= request.user)
    serializer = CartSerializer(cart)
    return Response (serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    raw_product_id = request.data.get('product_id')
    try:
        if isinstance(raw_product_id, bool) or not str(raw_product_id).isdigit():
            raise ValueError
        product_id = int(raw_product_id)
    except (TypeError, ValueError):
        return Response(
            {'error': 'A valid product_id is required'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

    cart, _ = Cart.objects.get_or_create(user=request.user)
    item, created = CartItem.objects.get_or_create(cart=cart, product=product)
    if not created:
        item.quantity +=1
        item.save()
    return Response(
        {'message': 'Product added to cart', 'cart': CartSerializer(cart).data},
        status=status.HTTP_200_OK,
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_cart_quantity(request):
    raw_item_id = request.data.get('item_id')
    raw_quantity = request.data.get('quantity')

    try:
        if (
            isinstance(raw_item_id, bool)
            or isinstance(raw_quantity, bool)
            or not str(raw_item_id).isdigit()
            or not str(raw_quantity).isdigit()
        ):
            raise ValueError
        item_id = int(raw_item_id)
        quantity = int(raw_quantity)
    except (TypeError, ValueError):
        return Response(
            {'error': 'A valid item_id and quantity are required'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if item_id < 1 or quantity < 1:
        return Response(
            {'error': 'item_id and quantity must be greater than zero'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        item = CartItem.objects.get(id=item_id, cart__user=request.user)
    except CartItem.DoesNotExist:
        return Response({'error': 'Cart item not found'}, status=status.HTTP_404_NOT_FOUND)

    item.quantity = quantity
    item.save()
    serializer = CartItemSerialzer(item)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request):
    raw_item_id = request.data.get('item_id')
    try:
        if isinstance(raw_item_id, bool) or not str(raw_item_id).isdigit():
            raise ValueError
        item_id = int(raw_item_id)
    except (TypeError, ValueError):
        return Response(
            {'error': 'A valid item_id is required'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    deleted, _ = CartItem.objects.filter(
        id=item_id,
        cart__user=request.user,
    ).delete()
    if not deleted:
        return Response({'error': 'Cart item not found'}, status=status.HTTP_404_NOT_FOUND)
    return Response({'message': 'Item removed from cart'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    name = str(request.data.get('name') or '').strip()
    address = str(request.data.get('address') or '').strip()
    phone = str(request.data.get('phone') or '').strip()
    payment_method = request.data.get('payment_method', 'COD')

    if not name or not address:
        return Response(
            {'error': 'Name and address are required'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if not phone.isdigit() or not 10 <= len(phone) <= 15:
        return Response({'error': 'Invalid phone number'}, status=status.HTTP_400_BAD_REQUEST)
    if len(name) > 200:
        return Response(
            {'error': 'Name must be 200 characters or fewer'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if not isinstance(payment_method, str) or payment_method not in dict(Order.PAYMENT_METHOD_CHOICES):
        return Response(
            {'error': 'Invalid payment method'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    cart, _ = Cart.objects.get_or_create(user=request.user)
    items = list(cart.items.select_related('product'))
    if not items:
        return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

    total = sum(
        (item.product.price * item.quantity for item in items),
        Decimal('0.00'),
    )

    with transaction.atomic():
        order = Order.objects.create(
            user=request.user,
            total_amount=total,
            name=name,
            address=address,
            phone=phone,
            payment_method=payment_method,
        )
        OrderItem.objects.bulk_create([
            OrderItem(
                order=order,
                Product=item.product,
                quantity=item.quantity,
                price=item.product.price,
            )
            for item in items
        ])
        cart.items.all().delete()

    return Response(
        {'message': 'Order created successfully', 'order_id': order.id},
        status=status.HTTP_201_CREATED,
    )

@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSeralizer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response(
            {
                'message': 'User created successfully',
                'user': UserSeralizer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
