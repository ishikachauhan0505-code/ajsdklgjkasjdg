import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { LogIn, LogOut, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BagCheckoutDrawer } from './components/BagCheckoutDrawer';
import { Header } from './components/Header';
import { OrdersModal } from './components/OrdersModal';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SellGarmentModal } from './components/SellGarmentModal';
import { CURATED_CATALOG, HERO_IMAGE_URL } from './data/catalog';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import {
  APPAREL_CATEGORIES,
  generateOrderNumber,
  LIMITS,
  sanitizeId,
  type ListingInput,
} from './lib/validation';
import type {
  ApparelCategory,
  CartItem,
  GarmentCondition,
  GarmentItem,
  GarmentSize,
  OrderLineItemRecord,
  OrderRecord,
  PaymentMethod,
} from './types/market';

type CategoryFilter = 'All' | ApparelCategory | 'Saved';
type SortOption = 'curated' | 'price-asc' | 'price-desc';

const BAG_STORAGE_KEY = 'loom_market_bag_v1';

export default function App() {
  const collectionRef = useRef<HTMLElement | null>(null);

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // Marketplace data
  const [communityListings, setCommunityListings] = useState<GarmentItem[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Cart state
  const [bagItems, setBagItems] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [conditionFilter, setConditionFilter] = useState<'All' | GarmentCondition>('All');
  const [sortBy, setSortBy] = useState<SortOption>('curated');

  // Modals / Drawers
  const [selectedProduct, setSelectedProduct] = useState<GarmentItem | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [sellOpen, setSellOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  // Persist bag to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // ignore storage errors
    }
  }, [bagItems]);

  // Auth subscription
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load active community listings from Firestore
  const fetchListings = useCallback(async () => {
    setListingsLoading(true);
    try {
      const q = query(
        collection(db, 'listings'),
        where('status', '==', 'active'),
        limit(30),
      );
      const snapshot = await getDocs(q);
      const loaded: GarmentItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          brand: String(data.brand ?? ''),
          category: data.category as ApparelCategory,
          condition: data.condition as GarmentCondition,
          price: Number(data.price ?? 0),
          sizes: (Array.isArray(data.sizes) ? data.sizes : ['M']) as GarmentSize[],
          colorName: String(data.colorName ?? ''),
          colorHex: String(data.colorHex ?? '#2C2E33'),
          fabric: String(data.fabric ?? ''),
          description: String(data.description ?? ''),
          imageUrl: '',
          stock: Number(data.stock ?? 1),
          status: (data.status as 'active' | 'sold') ?? 'active',
          sellerId: String(data.sellerId ?? ''),
          sellerName: String(data.sellerName ?? 'Marketplace Member'),
          isCommunityListing: true,
        };
      });
      setCommunityListings(loaded);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'listings');
    } finally {
      setListingsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchListings();
  }, [fetchListings]);

  // Load user's saved items & orders when signed in
  const fetchUserRecords = useCallback(async (uid: string) => {
    setOrdersLoading(true);
    try {
      const savedQuery = query(
        collection(db, 'savedItems'),
        where('userId', '==', uid),
        limit(50),
      );
      const savedSnap = await getDocs(savedQuery);
      setSavedIds(savedSnap.docs.map((d) => String(d.data().itemId ?? '')));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'savedItems');
    }

    try {
      const ordersQuery = query(
        collection(db, 'orders'),
        where('userId', '==', uid),
        limit(25),
      );
      const ordersSnap = await getDocs(ordersQuery);
      const loadedOrders: OrderRecord[] = ordersSnap.docs
        .map((d) => {
          const data = d.data();
          const createdTs = data.createdAt as Timestamp | undefined;
          return {
            id: d.id,
            userId: String(data.userId ?? ''),
            orderNumber: String(data.orderNumber ?? ''),
            customerName: String(data.customerName ?? ''),
            phone: String(data.phone ?? ''),
            address: String(data.address ?? ''),
            postalCode: String(data.postalCode ?? ''),
            paymentMethod: data.paymentMethod as PaymentMethod,
            itemsSummary: String(data.itemsSummary ?? ''),
            itemCount: Number(data.itemCount ?? 0),
            subtotal: Number(data.subtotal ?? 0),
            shippingFee: Number(data.shippingFee ?? 0),
            total: Number(data.total ?? 0),
            status: (data.status as 'confirmed' | 'cancelled') ?? 'confirmed',
            createdAtMs: createdTs?.toMillis ? createdTs.toMillis() : Date.now(),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      setOrders(loadedOrders);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (user) {
      void fetchUserRecords(user.uid);
    } else {
      setSavedIds([]);
      setOrders([]);
    }
  }, [authReady, user, fetchUserRecords]);

  // Combined catalog
  const allGarments = useMemo(
    () => [...communityListings, ...CURATED_CATALOG],
    [communityListings],
  );

  // Filtered garments
  const filteredGarments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allGarments.filter((item) => {
      if (categoryFilter === 'Saved') {
        if (!savedIds.includes(item.id)) return false;
      } else if (categoryFilter !== 'All') {
        if (item.category !== categoryFilter) return false;
      }
      if (conditionFilter !== 'All' && item.condition !== conditionFilter) {
        return false;
      }
      if (q) {
        const haystack =
          `${item.title} ${item.brand} ${item.category} ${item.fabric} ${item.colorName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [allGarments, categoryFilter, conditionFilter, searchQuery, sortBy, savedIds]);

  const bagCount = useMemo(
    () => bagItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [bagItems],
  );

  // Handlers
  const handleSignIn = async () => {
    try {
      const loggedIn = await signInWithGoogle();
      showToast(`Signed in as ${loggedIn.displayName || loggedIn.email}`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Sign-in was cancelled.',
      );
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    showToast('Signed out');
  };

  const handleAddToBag = (item: GarmentItem, size: GarmentSize) => {
    const cartKey = `${item.id}__${size}`;
    setBagItems((prev) => {
      const existing = prev.find((e) => e.cartKey === cartKey);
      if (existing) {
        return prev.map((e) =>
          e.cartKey === cartKey
            ? { ...e, quantity: Math.min(20, e.quantity + 1) }
            : e,
        );
      }
      return [...prev, { cartKey, item, size, quantity: 1 }];
    });
    showToast(`Added ${item.title} (${size}) to bag`);
  };

  const handleUpdateBagQty = (cartKey: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((entry) =>
          entry.cartKey === cartKey
            ? { ...entry, quantity: entry.quantity + delta }
            : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const handleRemoveBagItem = (cartKey: string) => {
    setBagItems((prev) => prev.filter((entry) => entry.cartKey !== cartKey));
  };

  const handleToggleSave = async (item: GarmentItem) => {
    if (!user) {
      showToast('Sign in with Google to save garments to your wardrobe.');
      await handleSignIn();
      return;
    }

    const savedDocId = sanitizeId(`${user.uid}_${item.id}`);
    const isAlreadySaved = savedIds.includes(item.id);
    const ref = doc(db, 'savedItems', savedDocId);

    if (isAlreadySaved) {
      setSavedIds((prev) => prev.filter((id) => id !== item.id));
      try {
        await deleteDoc(ref);
        showToast(`Removed ${item.title} from saved`);
      } catch (error) {
        setSavedIds((prev) => [...prev, item.id]);
        handleFirestoreError(error, OperationType.DELETE, `savedItems/${savedDocId}`);
      }
    } else {
      setSavedIds((prev) => [...prev, item.id]);
      try {
        await setDoc(ref, {
          userId: user.uid,
          itemId: sanitizeId(item.id),
          title: item.title.slice(0, LIMITS.TITLE_MAX),
          brand: item.brand.slice(0, LIMITS.BRAND_MAX),
          category: item.category,
          price: item.price,
          colorName: item.colorName.slice(0, LIMITS.COLOR_NAME_MAX),
          colorHex: item.colorHex,
          imageUrl: item.imageUrl.slice(0, 300),
          createdAt: serverTimestamp(),
        });
        showToast(`Saved ${item.title}`);
      } catch (error) {
        setSavedIds((prev) => prev.filter((id) => id !== item.id));
        handleFirestoreError(error, OperationType.CREATE, `savedItems/${savedDocId}`);
      }
    }
  };

  const handleCreateListing = async (input: ListingInput) => {
    if (!user) return;
    const listingId = sanitizeId(`lst_${Date.now()}_${user.uid.slice(0, 8)}`);
    const listingRef = doc(db, 'listings', listingId);

    try {
      await setDoc(listingRef, {
        title: input.title.slice(0, LIMITS.TITLE_MAX),
        brand: input.brand.slice(0, LIMITS.BRAND_MAX),
        category: input.category,
        condition: input.condition,
        price: input.price,
        sizes: input.sizes.slice(0, 6),
        colorName: input.colorName.slice(0, LIMITS.COLOR_NAME_MAX),
        colorHex: input.colorHex,
        fabric: input.fabric.slice(0, LIMITS.FABRIC_MAX),
        description: input.description.slice(0, LIMITS.DESCRIPTION_MAX),
        stock: input.stock,
        status: 'active',
        sellerId: user.uid,
        sellerName: (user.displayName || user.email || 'Marketplace Member').slice(
          0,
          LIMITS.SELLER_NAME_MAX,
        ),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await fetchListings();
      showToast(`Published ${input.title} to the marketplace`);
      scrollToCollection();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `listings/${listingId}`);
    }
  };

  const handleMarkListingSold = async (item: GarmentItem) => {
    if (!user || item.sellerId !== user.uid) return;
    const ref = doc(db, 'listings', item.id);
    try {
      await updateDoc(ref, {
        status: 'sold',
        stock: 0,
        updatedAt: serverTimestamp(),
      });
      await fetchListings();
      setSelectedProduct((curr) =>
        curr && curr.id === item.id ? { ...curr, status: 'sold', stock: 0 } : curr,
      );
      showToast(`Marked ${item.title} as sold`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `listings/${item.id}`);
    }
  };

  const handleDeleteListing = async (item: GarmentItem) => {
    if (!user || item.sellerId !== user.uid) return;
    const ref = doc(db, 'listings', item.id);
    try {
      await deleteDoc(ref);
      await fetchListings();
      showToast(`Removed ${item.title}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `listings/${item.id}`);
    }
  };

  const handlePlaceOrder = async (payload: {
    customerName: string;
    phone: string;
    address: string;
    postalCode: string;
    paymentMethod: PaymentMethod;
  }): Promise<OrderRecord> => {
    if (!user) {
      throw new Error('Please sign in to confirm your order.');
    }

    const orderId = sanitizeId(`ord_${Date.now()}_${user.uid.slice(0, 8)}`);
    const orderNumber = generateOrderNumber();
    const subtotal = bagItems.reduce(
      (sum, entry) => sum + entry.item.price * entry.quantity,
      0,
    );
    const shippingFee = subtotal >= 250 ? 0 : 12;
    const total = subtotal + shippingFee;
    const itemCount = bagItems.reduce((sum, entry) => sum + entry.quantity, 0);
    const itemsSummary = bagItems
      .map((entry) => `${entry.quantity}x ${entry.item.title} (${entry.size})`)
      .join(', ')
      .slice(0, LIMITS.ITEMS_SUMMARY_MAX);

    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', orderId);

    batch.set(orderRef, {
      userId: user.uid,
      orderNumber,
      customerName: payload.customerName.slice(0, LIMITS.CUSTOMER_NAME_MAX),
      phone: payload.phone.slice(0, LIMITS.PHONE_MAX),
      address: payload.address.slice(0, LIMITS.ADDRESS_MAX),
      postalCode: payload.postalCode.slice(0, LIMITS.POSTAL_MAX),
      paymentMethod: payload.paymentMethod,
      itemsSummary,
      itemCount,
      subtotal,
      shippingFee,
      total,
      status: 'confirmed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    bagItems.forEach((entry, idx) => {
      const lineId = sanitizeId(`line_${idx + 1}_${entry.item.id}`);
      const lineRef = doc(db, 'orders', orderId, 'lineItems', lineId);
      batch.set(lineRef, {
        orderId,
        itemId: sanitizeId(entry.item.id),
        title: entry.item.title.slice(0, LIMITS.TITLE_MAX),
        brand: entry.item.brand.slice(0, LIMITS.BRAND_MAX),
        size: entry.size,
        colorName: entry.item.colorName.slice(0, LIMITS.COLOR_NAME_MAX),
        quantity: entry.quantity,
        unitPrice: entry.item.price,
      });
    });

    try {
      await batch.commit();
      setBagItems([]);
      await fetchUserRecords(user.uid);
      const created: OrderRecord = {
        id: orderId,
        userId: user.uid,
        orderNumber,
        customerName: payload.customerName,
        phone: payload.phone,
        address: payload.address,
        postalCode: payload.postalCode,
        paymentMethod: payload.paymentMethod,
        itemsSummary,
        itemCount,
        subtotal,
        shippingFee,
        total,
        status: 'confirmed',
        createdAtMs: Date.now(),
      };
      return created;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  const handleLoadOrderLineItems = async (
    orderId: string,
  ): Promise<OrderLineItemRecord[]> => {
    const path = `orders/${orderId}/lineItems`;
    try {
      const snap = await getDocs(
        query(collection(db, 'orders', orderId, 'lineItems'), limit(30)),
      );
      return snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          orderId: String(data.orderId ?? orderId),
          itemId: String(data.itemId ?? ''),
          title: String(data.title ?? ''),
          brand: String(data.brand ?? ''),
          size: (data.size as GarmentSize) ?? 'M',
          colorName: String(data.colorName ?? ''),
          quantity: Number(data.quantity ?? 1),
          unitPrice: Number(data.unitPrice ?? 0),
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!user) return;
    const ref = doc(db, 'orders', orderId);
    try {
      await updateDoc(ref, {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      await fetchUserRecords(user.uid);
      showToast('Order cancelled');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const scrollToCollection = () => {
    collectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div id="top" className="min-h-screen bg-[#FAFAFA] text-[#111315] flex flex-col">
      <Header
        bagCount={bagCount}
        onNavigateCollection={() => {
          setCategoryFilter('All');
          scrollToCollection();
        }}
        onSelectOuterwear={() => {
          setCategoryFilter('Outerwear');
          scrollToCollection();
        }}
        onOpenSaved={() => {
          setCategoryFilter('Saved');
          scrollToCollection();
        }}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenSell={() => setSellOpen(true)}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        {/* Section 1: Storefront Hero Split */}
        <section className="border-b border-black/[0.08] bg-white">
          <div className="max-w-[1280px] mx-auto px-6 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs uppercase tracking-[0.14em] text-[#63615C] font-medium">
                Autumn / Winter Garment Exchange
              </p>
              <h1 className="font-display text-4xl md:text-5xl font-semibold text-[#111315] tracking-tight leading-[1.08] mt-3 text-balance">
                Small-batch clothes, built to circulate.
              </h1>
              <p className="mt-4 text-base text-[#4B5563] leading-relaxed max-w-md">
                Shop mill-sourced virgin wool outerwear, Kojima selvedge denim, and Belgian flax shirts alongside verified member wardrobe pieces.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToCollection}
                  className="px-6 py-3 min-h-[44px] text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Explore Collection
                </button>
                <button
                  type="button"
                  onClick={() => setSellOpen(true)}
                  className="px-5 py-3 min-h-[44px] text-sm font-medium text-[#111315] bg-[#F2F3F5] hover:bg-[#E5E7EB] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  List a Garment
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="aspect-[16/9] lg:aspect-auto lg:h-full min-h-[280px] lg:min-h-[420px] rounded-xl overflow-hidden bg-[#EEF0F2] border border-black/[0.08]">
                <img
                  src={HERO_IMAGE_URL}
                  alt="Loom & Market showroom rack displaying tailored linen trench coats, indigo denim jackets, and charcoal merino sweaters"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Curated & Community Marketplace Collection */}
        <section
          ref={collectionRef}
          aria-labelledby="collection-heading"
          className="max-w-[1280px] mx-auto px-6 py-12 md:py-16"
        >
          {/* Toolbar Row: Heading + Account Action */}
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-black/[0.08]">
            <div>
              <h2
                id="collection-heading"
                className="font-display text-2xl md:text-3xl font-semibold text-[#111315]"
              >
                Marketplace Catalog
              </h2>
              <p className="text-sm text-[#63615C] mt-1 tabular-nums">
                {filteredGarments.length}{' '}
                {filteredGarments.length === 1 ? 'garment' : 'garments'} available
                {listingsLoading ? ' · Syncing member listings...' : ''}
              </p>
            </div>

            {/* Member Sign-in / Account Control */}
            <div className="flex items-center gap-3">
              {authReady && user ? (
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-[#4B5563]">
                    Signed in as{' '}
                    <strong className="font-medium text-[#111315]">
                      {user.displayName || user.email}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-[#111315] bg-white border border-black/15 rounded-lg hover:border-black/40 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium text-[#111315] bg-white border border-black/15 rounded-lg hover:border-black/40 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign in with Google</span>
                </button>
              )}
            </div>
          </div>

          {/* Search, Category Tabs, Condition & Sort */}
          <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EEF0F2] rounded-lg w-fit">
              {(['All', ...APPAREL_CATEGORIES, 'Saved'] as CategoryFilter[]).map(
                (tab) => {
                  const active = categoryFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setCategoryFilter(tab)}
                      className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-[#111315] shadow-sm'
                          : 'text-[#4B5563] hover:text-[#111315]'
                      }`}
                    >
                      {tab === 'Saved' ? `Saved (${savedIds.length})` : tab}
                    </button>
                  );
                },
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <Search
                  className="w-4 h-4 text-[#63615C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search clothes, fabric, brand..."
                  aria-label="Search clothing catalog"
                  className="w-full pl-9 pr-8 py-2 min-h-[40px] text-sm bg-white border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#63615C] hover:text-[#111315] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                aria-label="Filter by condition"
                value={conditionFilter}
                onChange={(e) =>
                  setConditionFilter(e.target.value as 'All' | GarmentCondition)
                }
                className="px-3 py-2 min-h-[40px] text-xs font-medium bg-white border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF] cursor-pointer"
              >
                <option value="All">All Conditions</option>
                <option value="New with Tags">New with Tags</option>
                <option value="Archival Mint">Archival Mint</option>
                <option value="Gently Worn">Gently Worn</option>
              </select>

              <select
                aria-label="Sort garments"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2 min-h-[40px] text-xs font-medium bg-white border border-black/15 rounded-lg focus:outline-none focus:border-[#1E40AF] cursor-pointer"
              >
                <option value="curated">Sort: Curated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* 3-Column Product Grid */}
          {filteredGarments.length === 0 ? (
            <div className="mt-10 bg-white border border-black/[0.08] rounded-xl py-16 px-6 text-center">
              <p className="font-display text-xl font-medium text-[#111315]">
                {categoryFilter === 'Saved'
                  ? 'No saved garments yet'
                  : 'No garments match your filters'}
              </p>
              <p className="text-sm text-[#63615C] mt-2 max-w-md mx-auto">
                {categoryFilter === 'Saved'
                  ? 'Bookmark pieces from the catalog to build your seasonal shortlist.'
                  : 'Try clearing your search term or switching category and condition filters.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('All');
                  setConditionFilter('All');
                  setSearchQuery('');
                }}
                className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#111315] text-white rounded-lg hover:bg-[#272A2E] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredGarments.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  isSaved={savedIds.includes(item.id)}
                  onSelect={setSelectedProduct}
                  onToggleSave={handleToggleSave}
                  onQuickAdd={handleAddToBag}
                />
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Craftsmanship & Marketplace Guarantees */}
        <section className="border-t border-black/[0.08] bg-white">
          <div className="max-w-[1280px] mx-auto px-6 py-14 md:py-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#111315]">
                  01. Verified Textiles
                </h3>
                <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                  Every garment lists its exact mill weight, fiber composition, and condition grade—from raw shuttle-loomed denim to 580gsm virgin wool.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#111315]">
                  02. Direct Member Exchange
                </h3>
                <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                  List unworn or archival pieces directly from your wardrobe with transparent sizing, colorway swatches, and live stock tracking.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#111315]">
                  03. Flexible Checkout &amp; COD
                </h3>
                <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
                  Pay on delivery or by card on file with complimentary insured shipping on orders over $250 and instant receipt tracking.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Section 4: Footer */}
      <footer className="border-t border-black/[0.08] bg-[#FAFAFA]">
        <div className="max-w-[1280px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#63615C]">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-semibold text-[#111315]">
              Loom &amp; Market
            </span>
            <span aria-hidden="true">·</span>
            <span>Curated Apparel &amp; Member Exchange</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={scrollToCollection}
              className="hover:text-[#111315] cursor-pointer"
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => setSellOpen(true)}
              className="hover:text-[#111315] cursor-pointer"
            >
              Sell Garment
            </button>
            <button
              type="button"
              onClick={() => setOrdersOpen(true)}
              className="hover:text-[#111315] cursor-pointer"
            >
              Orders
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        item={selectedProduct}
        isSaved={selectedProduct ? savedIds.includes(selectedProduct.id) : false}
        currentUserId={user?.uid ?? null}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onToggleSave={handleToggleSave}
        onMarkSold={handleMarkListingSold}
        onDeleteListing={handleDeleteListing}
      />

      <BagCheckoutDrawer
        open={bagOpen}
        items={bagItems}
        isSignedIn={Boolean(user)}
        defaultCustomerName={user?.displayName || ''}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateBagQty}
        onRemoveItem={handleRemoveBagItem}
        onSignIn={handleSignIn}
        onPlaceOrder={handlePlaceOrder}
      />

      <SellGarmentModal
        open={sellOpen}
        isSignedIn={Boolean(user)}
        onClose={() => setSellOpen(false)}
        onSignIn={handleSignIn}
        onCreateListing={handleCreateListing}
      />

      <OrdersModal
        open={ordersOpen}
        isSignedIn={Boolean(user)}
        orders={orders}
        loading={ordersLoading}
        onClose={() => setOrdersOpen(false)}
        onSignIn={handleSignIn}
        onLoadLineItems={handleLoadOrderLineItems}
        onCancelOrder={handleCancelOrder}
      />

      {/* Non-blocking feedback toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#111315] text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg border border-white/10"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
