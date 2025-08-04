import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { DiagramContent, Tool, DiagramElement, Connection, AnchorPosition, ResizeDirection, CanvasHandle } from './types';
import { useAppContext } from '../../contexts/AppContext';
import DiagramNodeComponent from './DiagramNode';
import { diagramColorThemes, defaultLightColors, defaultDarkColors } from '../../lib/color-helpers';

interface DiagramCanvasProps {
    diagramContent: DiagramContent | null;
    onContentChange: (content: DiagramContent) => void;
    activeTool: Tool;
    setActiveTool: (tool: Tool) => void;
    selectedElementId: string | null;
    setSelectedElementId: (id: string | null) => void;
    setContextMenu: (menu: { elementId: string, x: number, y: number } | null) => void;
    lastUsedColor: string;
}

const MIN_SCALE = 0.1;
const MAX_SCALE = 4;
const GRID_SIZE = 20;
const ZOOM_SENSITIVITY = 0.002;

// Debounce helper function
function debounce<F extends (...args: any[]) => any>(func: F, wait: number): (...args: Parameters<F>) => void {
  let timeout: ReturnType<typeof setTimeout> | null;
  return function(this: any, ...args: Parameters<F>) {
    const context = this;
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => {
      timeout = null;
      func.apply(context, args);
    }, wait);
  };
}

const getAnchorPoint = (el: DiagramElement, anchor: AnchorPosition) => {
    switch (anchor) {
        case 'top': return { x: el.x + el.width / 2, y: el.y };
        case 'bottom': return { x: el.x + el.width / 2, y: el.y + el.height };
        case 'left': return { x: el.x, y: el.y + el.height / 2 };
        case 'right': return { x: el.x + el.width, y: el.y + el.height / 2 };
    }
};

const getCurvePath = (p1: {x:number, y:number}, p2: {x:number, y:number}, anchor1: AnchorPosition, anchor2: AnchorPosition) => {
    const vOffset = Math.max(50, Math.abs(p1.y - p2.y) * 0.4);
    const hOffset = Math.max(50, Math.abs(p1.x - p2.x) * 0.4);
    let c1, c2;

    if (anchor1 === 'top') c1 = { x: p1.x, y: p1.y - vOffset };
    else if (anchor1 === 'bottom') c1 = { x: p1.x, y: p1.y + vOffset };
    else if (anchor1 === 'left') c1 = { x: p1.x - hOffset, y: p1.y };
    else c1 = { x: p1.x + hOffset, y: p1.y };

    if (anchor2 === 'top') c2 = { x: p2.x, y: p2.y - vOffset };
    else if (anchor2 === 'bottom') c2 = { x: p2.x, y: p2.y + vOffset };
    else if (anchor2 === 'left') c2 = { x: p2.x - hOffset, y: p2.y };
    else c2 = { x: p2.x + hOffset, y: p2.y };
    
    return `M ${p1.x} ${p1.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
};

const DiagramCanvas = React.forwardRef<CanvasHandle, DiagramCanvasProps>(({ 
    diagramContent, onContentChange, activeTool, setActiveTool, selectedElementId, setSelectedElementId,
    setContextMenu, lastUsedColor
}, ref) => {
    const { t, theme } = useAppContext();
    const [viewState, setViewState] = useState({ scale: 1, x: 0, y: 0 });
    const [isSpacePressed, setIsSpacePressed] = useState(false);
    const canvasRef = useRef<HTMLDivElement>(null);
    const interactionRef = useRef<any>(null);

    // Local state for high-performance updates.
    const [localContent, setLocalContent] = useState<DiagramContent | null>(diagramContent);

    // Debounced function to update the parent component.
    const debouncedParentUpdate = useCallback(debounce((newContent: DiagramContent) => {
        onContentChange(newContent);
    }, 500), [onContentChange]);

    useEffect(() => {
        setLocalContent(diagramContent);
    }, [diagramContent]);

    // Effect to trigger debounced update to parent
    useEffect(() => {
        if (localContent && localContent !== diagramContent) {
            debouncedParentUpdate(localContent);
        }
    }, [localContent, diagramContent, debouncedParentUpdate]);

    const elementsMap = useMemo(() => {
        if (!localContent?.elements) return new Map<string, DiagramElement>();
        return new Map(localContent.elements.map(el => [el.id, el]));
    }, [localContent?.elements]);

    const handleUpdateElement = useCallback((elementId: string, updates: Partial<DiagramElement>) => {
        setLocalContent(currentContent => {
            if (!currentContent) return null;
            const newElements = currentContent.elements.map(el => 
                el.id === elementId ? { ...el, ...updates } : el
            );
            return { ...currentContent, elements: newElements };
        });
    }, []);

    React.useImperativeHandle(ref, () => ({
        updateElementColor: (elementId: string, colorName: string) => {
            const colors = colorName === 'default'
                ? (theme === 'dark' ? defaultDarkColors : defaultLightColors)
                : diagramColorThemes[colorName];

            if (!colors) return;
            
            handleUpdateElement(elementId, {
                backgroundColor: colors.background,
                borderColor: colors.border,
            });
        }
    }), [theme, handleUpdateElement]);

    // Robust wheel handler to prevent browser zoom conflicts
    useEffect(() => {
        const canvasEl = canvasRef.current;
        if (!canvasEl) return;

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            e.stopPropagation();

            const { clientX, clientY, deltaY, deltaX, ctrlKey, metaKey } = e;

            if (ctrlKey || metaKey) {
                // Zoom logic
                setViewState(prev => {
                    const rect = canvasEl.getBoundingClientRect();
                    const zoomFactor = 1 - deltaY * ZOOM_SENSITIVITY;
                    const newScale = Math.min(Math.max(prev.scale * zoomFactor, MIN_SCALE), MAX_SCALE);
                    
                    if (Math.abs(newScale - prev.scale) < 1e-5) return prev;

                    const mouseX = clientX - rect.left;
                    const mouseY = clientY - rect.top;
                    const contentX = (mouseX - prev.x) / prev.scale;
                    const contentY = (mouseY - prev.y) / prev.scale;
                    const newX = mouseX - contentX * newScale;
                    const newY = mouseY - contentY * newScale;
                    
                    return { scale: newScale, x: newX, y: newY };
                });
            } else {
                // Pan logic
                setViewState(prev => ({ ...prev, x: prev.x - deltaX, y: prev.y - deltaY }));
            }
        };
        
        canvasEl.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
            if (canvasEl) {
                canvasEl.removeEventListener('wheel', handleWheel);
            }
        };
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.repeat || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
            if (e.code === 'Space') { e.preventDefault(); setIsSpacePressed(true); }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') { e.preventDefault(); setIsSpacePressed(false); }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => { window.removeEventListener('keydown', handleKeyDown); window.removeEventListener('keyup', handleKeyUp); };
    }, []);

    const getCursor = () => {
        if (interactionRef.current?.type === 'panning' || interactionRef.current?.type === 'touch_pan') return 'grabbing';
        if (isSpacePressed) return 'grab';
        switch (activeTool) {
            case 'pan': return 'grab';
            case 'note': return 'crosshair';
            default: return 'default';
        }
    }
    
    const handleDeleteElement = (elementId: string) => {
        setLocalContent(currentContent => {
            if (!currentContent) return null;
            const newElements = currentContent.elements.filter(el => el.id !== elementId);
            const newConnections = currentContent.connections.filter(c => c.fromNodeId !== elementId && c.toNodeId !== elementId);
            return { elements: newElements, connections: newConnections };
        });
        if (selectedElementId === elementId) {
            setSelectedElementId(null);
        }
    };

     const handleElementInteraction = useCallback((type: 'move' | 'resize' | 'connect' | 'contextmenu', element: DiagramElement, e: React.MouseEvent, extra?: any) => {
        if (isSpacePressed || !canvasRef.current || !localContent) return;
        e.stopPropagation();
        
        if (type === 'contextmenu') {
            setSelectedElementId(element.id);
            setContextMenu({ elementId: element.id, x: e.clientX, y: e.clientY });
            return;
        }

        if (activeTool !== 'select' && type !== 'connect') return;
        
        const rect = canvasRef.current.getBoundingClientRect();
        const startWorldX = (e.clientX - rect.left - viewState.x) / viewState.scale;
        const startWorldY = (e.clientY - rect.top - viewState.y) / viewState.scale;
        const elementNode = e.currentTarget.closest<HTMLElement>('[data-element-id]');
        if (!elementNode) return;

        const connectedPaths = localContent.connections
            .filter(c => c.fromNodeId === element.id || c.toNodeId === element.id)
            .map(c => ({
                conn: c,
                pathElement: canvasRef.current?.querySelector(`[data-connection-id="${c.id}"]`) as SVGPathElement | null
            })).filter(p => p.pathElement);

        if (type === 'move') {
             interactionRef.current = { 
                type: 'moving', elementId: element.id, elementNode, connectedPaths,
                offsetWorldX: startWorldX - element.x,
                offsetWorldY: startWorldY - element.y,
            };
        }
        if (type === 'resize') {
             interactionRef.current = { type: 'resizing', elementNode, elementId: element.id, direction: extra.direction as ResizeDirection, originalElement: { ...element }, startX: e.clientX, startY: e.clientY, connectedPaths };
        }
        if (type === 'connect') {
            const tempPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            tempPath.setAttribute('stroke', theme === 'dark' ? '#60a5fa' : '#3b82f6');
            tempPath.setAttribute('stroke-width', '2');
            tempPath.setAttribute('stroke-dasharray', '5,5');
            tempPath.setAttribute('fill', 'none');
            
            const svgG = canvasRef.current?.querySelector('svg > g');
            svgG?.appendChild(tempPath);
            
            interactionRef.current = { type: 'connecting', fromNodeId: element.id, fromAnchor: extra.anchor as AnchorPosition, fromPoint: getAnchorPoint(element, extra.anchor), tempPathElement: tempPath };
        }
    }, [activeTool, viewState, isSpacePressed, setContextMenu, setSelectedElementId, localContent, theme]);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (!interactionRef.current || !canvasRef.current || interactionRef.current.type.startsWith('touch')) return;
        const interaction = interactionRef.current;

        if (interaction.type === 'panning') {
            const dx = e.clientX - interaction.startX;
            const dy = e.clientY - interaction.startY;
            setViewState(prev => ({
                ...prev,
                x: interaction.initialViewState.x + dx,
                y: interaction.initialViewState.y + dy,
            }));
            return;
        }
        
        const rect = canvasRef.current.getBoundingClientRect();
        const worldMouseX = (e.clientX - rect.left - viewState.x) / viewState.scale;
        const worldMouseY = (e.clientY - rect.top - viewState.y) / viewState.scale;
        
        if (interaction.type === 'connecting') {
             const toPoint = { x: worldMouseX, y: worldMouseY };
             const d = getCurvePath(interaction.fromPoint, toPoint, interaction.fromAnchor, 'left');
             interaction.tempPathElement.setAttribute('d', d);
             return;
        }

        let tempUpdatedElement: DiagramElement | null = null;
        const { elementNode } = interaction;

        if (interaction.type === 'moving') {
            const { offsetWorldX, offsetWorldY } = interaction;
            const newX = worldMouseX - offsetWorldX;
            const newY = worldMouseY - offsetWorldY;
            
            elementNode.style.transform = `translate(${newX}px, ${newY}px)`;
            
            const originalElement = elementsMap.get(interaction.elementId)!;
            tempUpdatedElement = { ...originalElement, x: newX, y: newY };
        }

        if (interaction.type === 'resizing') {
             const { direction, originalElement, startX, startY } = interaction;
             const dx = (e.clientX - startX) / viewState.scale;
             const dy = (e.clientY - startY) / viewState.scale;
             let { x, y, width, height } = originalElement;
             if (direction.includes('left')) { x += dx; width -= dx; }
             if (direction.includes('right')) { width += dx; }
             if (direction.includes('top')) { y += dy; height -= dy; }
             if (direction.includes('bottom')) { height += dy; }
             const minSize = 50;
             if (width < minSize) { width = minSize; x = originalElement.x + (direction.includes('left') ? originalElement.width - minSize : 0); }
             if (height < minSize) { height = minSize; y = originalElement.y + (direction.includes('top') ? originalElement.height - minSize : 0); }

             elementNode.style.transform = `translate(${x}px, ${y}px)`;
             elementNode.style.width = `${width}px`;
             elementNode.style.height = `${height}px`;
             tempUpdatedElement = { ...originalElement, x, y, width, height };
        }

        if (tempUpdatedElement) {
            interaction.finalElementState = tempUpdatedElement;
            for (const { conn, pathElement } of interaction.connectedPaths) {
                const otherNodeId = conn.fromNodeId === tempUpdatedElement.id ? conn.toNodeId : conn.fromNodeId;
                const otherEl = elementsMap.get(otherNodeId);
                if (otherEl) {
                    const fromEl = conn.fromNodeId === tempUpdatedElement.id ? tempUpdatedElement : otherEl;
                    const toEl = conn.toNodeId === tempUpdatedElement.id ? tempUpdatedElement : otherEl;
                    const p1 = getAnchorPoint(fromEl, conn.fromAnchor);
                    const p2 = getAnchorPoint(toEl, conn.toAnchor);
                    pathElement.setAttribute('d', getCurvePath(p1, p2, conn.fromAnchor, conn.toAnchor));
                }
            }
        }
    }, [viewState, elementsMap]);

    const handleMouseUp = useCallback((e: React.MouseEvent) => {
        if (interactionRef.current?.type.startsWith('touch')) return;
        const interaction = interactionRef.current;
        if (!interaction || !localContent) {
            interactionRef.current = null;
            return;
        }

        if ((interaction.type === 'moving' || interaction.type === 'resizing') && interaction.finalElementState) {
            const { elementId, finalElementState } = interaction;
            handleUpdateElement(elementId, finalElementState);
        }

        if (interaction.type === 'connecting' && canvasRef.current) {
            interaction.tempPathElement.remove();
            const targetData = (e.target as HTMLElement).closest('[data-element-id]');
            const toNodeId = targetData?.getAttribute('data-element-id');
            const toEl = elementsMap.get(toNodeId!);

            if (toEl && toNodeId !== interaction.fromNodeId) {
                const rect = canvasRef.current.getBoundingClientRect();
                const worldMouseX = (e.clientX - rect.left - viewState.x) / viewState.scale;
                const worldMouseY = (e.clientY - rect.top - viewState.y) / viewState.scale;
                let closestAnchor: AnchorPosition = 'left';
                let minDistance = Infinity;

                (['top', 'right', 'bottom', 'left'] as AnchorPosition[]).forEach(anchor => {
                    const anchorPoint = getAnchorPoint(toEl, anchor);
                    const distance = Math.hypot(worldMouseX - anchorPoint.x, worldMouseY - anchorPoint.y);
                    if (distance < minDistance) {
                        minDistance = distance;
                        closestAnchor = anchor;
                    }
                });

                const newConnection: Connection = {
                    id: Date.now().toString(),
                    fromNodeId: interaction.fromNodeId, fromAnchor: interaction.fromAnchor,
                    toNodeId: toNodeId!, toAnchor: closestAnchor,
                };
                setLocalContent(currentContent => currentContent ? { ...currentContent, connections: [...currentContent.connections, newConnection] } : null);
            }
        }
        interactionRef.current = null;
    }, [localContent, viewState, elementsMap, handleUpdateElement]);
    
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!canvasRef.current || !localContent) return;
        setContextMenu(null);

        const clickedOnElement = (e.target as HTMLElement).closest('[data-element-id]');
        if (clickedOnElement) {
            return;
        }

        setSelectedElementId(null);
        
        if (activeTool === 'pan' || e.button === 1 || (e.button === 0 && isSpacePressed)) {
             interactionRef.current = { 
                type: 'panning', 
                startX: e.clientX, 
                startY: e.clientY,
                initialViewState: { ...viewState }
            };
            return;
        }

        if (activeTool === 'note') {
            const rect = canvasRef.current.getBoundingClientRect();
            const mouseX = (e.clientX - rect.left - viewState.x) / viewState.scale;
            const mouseY = (e.clientY - rect.top - viewState.y) / viewState.scale;
            
            const colors = lastUsedColor === 'default'
                ? (theme === 'dark' ? defaultDarkColors : defaultLightColors)
                : diagramColorThemes[lastUsedColor];

            const newElement: DiagramElement = {
                id: Date.now().toString(),
                x: mouseX - 125, y: mouseY - 75, width: 250, height: 150,
                title: t('diagramNodeTitle'), content: '',
                createdAt: new Date().toISOString(),
                backgroundColor: colors.background,
                borderColor: colors.border,
            };
            setLocalContent(currentContent => currentContent ? { ...currentContent, elements: [...currentContent.elements, newElement] } : null);
            setSelectedElementId(newElement.id);
            setActiveTool('select');
            return;
        }
    };
    
    // Touch Handlers for mobile navigation
    const handleTouchStart = (e: React.TouchEvent) => {
        if ((e.target as HTMLElement).closest('[data-element-id]')) {
            return; // Let synthetic mouse events handle element interactions
        }
        e.preventDefault();
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            interactionRef.current = { type: 'touch_pan', lastX: touch.clientX, lastY: touch.clientY };
        } else if (e.touches.length === 2) {
            const t1 = e.touches[0];
            const t2 = e.touches[1];
            interactionRef.current = { 
                type: 'touch_zoom', 
                lastDist: Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY),
                lastMidpoint: { x: (t1.clientX + t2.clientX) / 2, y: (t1.clientY + t2.clientY) / 2 }
            };
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!interactionRef.current || !interactionRef.current.type.startsWith('touch')) return;
        e.preventDefault();
        const interaction = interactionRef.current;

        if (interaction.type === 'touch_pan' && e.touches.length === 1) {
            const touch = e.touches[0];
            const dx = touch.clientX - interaction.lastX;
            const dy = touch.clientY - interaction.lastY;
            setViewState(v => ({ ...v, x: v.x + dx, y: v.y + dy }));
            interactionRef.current = { ...interaction, lastX: touch.clientX, lastY: touch.clientY };
        } else if (interaction.type === 'touch_zoom' && e.touches.length === 2) {
            const t1 = e.touches[0];
            const t2 = e.touches[1];
            const newDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
            const newMidpoint = { x: (t1.clientX + t2.clientX) / 2, y: (t1.clientY + t2.clientY) / 2 };

            setViewState(prev => {
                const rect = canvasRef.current!.getBoundingClientRect();
                const scaleChange = newDist / interaction.lastDist;
                const newScale = Math.min(Math.max(prev.scale * scaleChange, MIN_SCALE), MAX_SCALE);

                const panDx = newMidpoint.x - interaction.lastMidpoint.x;
                const panDy = newMidpoint.y - interaction.lastMidpoint.y;

                if (Math.abs(newScale - prev.scale) < 1e-5) return { ...prev, x: prev.x + panDx, y: prev.y + panDy };

                const mouseX = newMidpoint.x - rect.left;
                const mouseY = newMidpoint.y - rect.top;

                const contentX = (mouseX - prev.x) / prev.scale;
                const contentY = (mouseY - prev.y) / prev.scale;

                const newX = mouseX - contentX * newScale;
                const newY = mouseY - contentY * newScale;
                
                return { scale: newScale, x: newX + panDx, y: newY + panDy };
            });
            interactionRef.current = { ...interaction, lastDist: newDist, lastMidpoint: newMidpoint };
        }
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (e.touches.length === 0) {
            interactionRef.current = null;
        } else if (e.touches.length === 1) {
            handleTouchStart(e as any); // Reset to pan mode
        }
    };

    const dotColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

    if (!localContent) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4 bg-gray-50 dark:bg-gray-800">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z"/></svg>
                <h2 className="mt-4 text-2xl font-semibold text-gray-800 dark:text-gray-100">{t('diagramWelcome')}</h2>
                <p className="mt-2 text-gray-500 dark:text-gray-400">{t('diagramWelcomeDesc')}</p>
            </div>
        );
    }

    return (
        <div 
            ref={canvasRef}
            className="flex-1 overflow-hidden relative bg-white dark:bg-gray-900"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onContextMenu={(e) => e.preventDefault()}
            style={{
                touchAction: 'none',
                cursor: getCursor(),
                backgroundSize: `${GRID_SIZE * viewState.scale}px ${GRID_SIZE * viewState.scale}px`,
                backgroundImage: `radial-gradient(circle at 1px 1px, ${dotColor} 1px, transparent 0)`,
                backgroundPosition: `${viewState.x % (GRID_SIZE * viewState.scale)}px ${viewState.y % (GRID_SIZE * viewState.scale)}px`,
            }}
        >
            <div 
              className="w-full h-full"
              style={{ transform: `translate(${viewState.x}px, ${viewState.y}px) scale(${viewState.scale})`, transformOrigin: 'top left', willChange: 'transform' }}
            >
                <svg width="100%" height="100%" className="absolute top-0 left-0 overflow-visible pointer-events-none">
                    <defs>
                        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                        </marker>
                    </defs>
                    <g>
                        {localContent.connections.map(conn => {
                            const fromEl = elementsMap.get(conn.fromNodeId);
                            const toEl = elementsMap.get(conn.toNodeId);
                            if (!fromEl || !toEl) return null;
                            const p1 = getAnchorPoint(fromEl, conn.fromAnchor);
                            const p2 = getAnchorPoint(toEl, conn.toAnchor);
                            return <path key={conn.id} data-connection-id={conn.id} d={getCurvePath(p1, p2, conn.fromAnchor, conn.toAnchor)} stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} strokeWidth="2" fill="none" markerEnd="url(#arrow)" />
                        })}
                    </g>
                </svg>

                {localContent.elements.map(element => (
                    <DiagramNodeComponent
                        key={element.id}
                        element={element}
                        isSelected={selectedElementId === element.id}
                        onSelect={setSelectedElementId}
                        onInteraction={handleElementInteraction}
                        onUpdate={(updates) => handleUpdateElement(element.id, updates)}
                        onDelete={() => handleDeleteElement(element.id)}
                    />
                ))}
            </div>
        </div>
    );
});

export default DiagramCanvas;