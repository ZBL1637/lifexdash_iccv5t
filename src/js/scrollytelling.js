/**
 * 滚动式叙事模块
 * 负责处理滚动触发的动画和图表更新
 */

class ScrollytellingManager {
    constructor() {
        this.currentStep = 0;
        this.steps = [];
        this.isInitialized = false;
        this.observers = new Map();
    }

    /**
     * 初始化滚动式叙事
     */
    init() {
        if (this.isInitialized) return;
        
        this.setupChapter1Scrollytelling();
        this.setupChapter2Scrollytelling();
        this.isInitialized = true;
        
        console.log('滚动式叙事初始化完成');
    }

    /**
     * 设置第一章的滚动式叙事
     */
    setupChapter1Scrollytelling() {
        const chapter1 = document.querySelector('#chapter1');
        if (!chapter1) return;

        const scrollyContainer = chapter1.querySelector('.scrollytelling-container');
        const chartContainer = chapter1.querySelector('#chapter1-chart');
        const textSteps = chapter1.querySelectorAll('.story-step');

        if (!scrollyContainer || !chartContainer || textSteps.length === 0) return;

        // 定义步骤配置
        const stepConfigs = [
            {
                id: 'step1',
                title: '前现代的脆弱',
                highlightYears: [1543, 1600],
                description: '在工业革命之前，人类的预期人口寿命极其脆弱，常年徘徊在30-40岁之间。'
            },
            {
                id: 'step2', 
                title: '瘟疫的阴影',
                highlightYears: [1558, 1665],
                description: '1558年的流感大流行和1665年的伦敦大瘟疫，让预期人口寿命急剧下降。',
                events: [
                    {year: 1558, event: '流感大流行'},
                    {year: 1665, event: '伦敦大瘟疫'}
                ]
            },
            {
                id: 'step3',
                title: '饥荒与死亡',
                highlightYears: [1728, 1740],
                description: '严重的饥荒周期性地席卷欧洲，死亡率居高不下。',
                events: [
                    {year: 1728, event: '严重饥荒'}
                ]
            },
            {
                id: 'step4',
                title: '缓慢的改善',
                highlightYears: [1750, 1800],
                description: '18世纪后期，随着农业技术的改进，预期人口寿命开始缓慢上升。'
            }
        ];

        // 为每个文本步骤设置观察器
        textSteps.forEach((step, index) => {
            const config = stepConfigs[index];
            if (!config) return;

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.updateChapter1Chart(chartContainer, config);
                        this.highlightCurrentStep(textSteps, index);
                    }
                });
            }, {
                threshold: 0.5,
                rootMargin: '-20% 0px -20% 0px'
            });

            observer.observe(step);
            this.observers.set(`chapter1-step-${index}`, observer);
        });
    }

    /**
     * 设置第二章的滚动式叙事
     */
    setupChapter2Scrollytelling() {
        const chapter2 = document.querySelector('#chapter2');
        if (!chapter2) return;

        // 设置工业化双刃剑小节的滚动式叙事
        const industrialSection = chapter2.querySelector('.subsection:first-of-type');
        if (industrialSection) {
            const chartContainer = industrialSection.querySelector('#chapter2-1-chart');
            const textSteps = industrialSection.querySelectorAll('.story-step');

            if (chartContainer && textSteps.length > 0) {
                textSteps.forEach((step, index) => {
                    const observer = new IntersectionObserver((entries) => {
                        entries.forEach(entry => {
                            if (entry.isIntersecting) {
                                this.updateIndustrialChart(chartContainer, index);
                                this.highlightCurrentStep(textSteps, index);
                            }
                        });
                    }, {
                        threshold: 0.5,
                        rootMargin: '-20% 0px -20% 0px'
                    });

                    observer.observe(step);
                    this.observers.set(`chapter2-industrial-step-${index}`, observer);
                });
            }
        }

        // 设置现代性灾难小节的滚动式叙事
        const disasterSection = chapter2.querySelector('.subsection:last-of-type');
        if (disasterSection) {
            const chartContainer = disasterSection.querySelector('#chapter2-3-chart');
            const textSteps = disasterSection.querySelectorAll('.story-step');

            if (chartContainer && textSteps.length > 0) {
                textSteps.forEach((step, index) => {
                    const observer = new IntersectionObserver((entries) => {
                        entries.forEach(entry => {
                            if (entry.isIntersecting) {
                                this.updateDisasterChart(chartContainer, index);
                                this.highlightCurrentStep(textSteps, index);
                            }
                        });
                    }, {
                        threshold: 0.5,
                        rootMargin: '-20% 0px -20% 0px'
                    });

                    observer.observe(step);
                    this.observers.set(`chapter2-disaster-step-${index}`, observer);
                });
            }
        }

        // 设置科学突破小节的观察器
        const scienceSection = chapter2.querySelector('.science-breakthrough');
        if (scienceSection) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateScienceBreakthroughs(scienceSection);
                    }
                });
            }, {
                threshold: 0.3,
                rootMargin: '-10% 0px -10% 0px'
            });

            observer.observe(scienceSection);
            this.observers.set('chapter2-science', observer);
        }
    }

    /**
     * 更新第一章图表
     */
    updateChapter1Chart(container, config) {
        if (!window.globalData || !window.globalData.globalAvg) return;

        // 清除之前的高亮
        d3.select(container).selectAll('.highlight-area').remove();
        d3.select(container).selectAll('.event-annotation').remove();

        const svg = d3.select(container).select('svg');
        if (svg.empty()) return;

        const g = svg.select('g');
        const width = container.clientWidth - 100;
        const height = 300;

        // 创建比例尺（与图表创建时保持一致）
        const xScale = d3.scaleLinear()
            .domain([1543, 1800])
            .range([0, width]);

        const yScale = d3.scaleLinear()
            .domain([25, 45])
            .range([height, 0]);

        // 添加高亮区域
        if (config.highlightYears && config.highlightYears.length >= 2) {
            const [startYear, endYear] = config.highlightYears;
            
            g.append('rect')
                .attr('class', 'highlight-area')
                .attr('x', xScale(startYear))
                .attr('y', 0)
                .attr('width', xScale(endYear) - xScale(startYear))
                .attr('height', height)
                .attr('fill', '#B87333')
                .attr('opacity', 0)
                .transition()
                .duration(800)
                .attr('opacity', 0.2);
        }

        // 添加事件标注
        if (config.events) {
            config.events.forEach((event, i) => {
                const eventData = window.globalData.globalAvg.find(d => 
                    Math.abs(d.Year - event.year) <= 2
                );
                
                if (eventData) {
                    const annotation = g.append('g')
                        .attr('class', 'event-annotation')
                        .attr('opacity', 0);

                    // 添加指示线
                    annotation.append('line')
                        .attr('x1', xScale(eventData.Year))
                        .attr('x2', xScale(eventData.Year))
                        .attr('y1', yScale(eventData['Global Average Life Expectancy']))
                        .attr('y2', yScale(eventData['Global Average Life Expectancy']) - 30)
                        .attr('stroke', '#C8102E')
                        .attr('stroke-width', 2);

                    // 添加标注文本
                    annotation.append('text')
                        .attr('x', xScale(eventData.Year))
                        .attr('y', yScale(eventData['Global Average Life Expectancy']) - 35)
                        .attr('text-anchor', 'middle')
                        .attr('font-size', '11px')
                        .attr('font-weight', 'bold')
                        .attr('fill', '#C8102E')
                        .text(event.event);

                    // 动画显示
                    annotation.transition()
                        .duration(600)
                        .delay(i * 200)
                        .attr('opacity', 1);
                }
            });
        }

        // 更新描述文本
        this.updateStepDescription(config);
    }

    /**
     * 更新步骤描述
     */
    updateStepDescription(config) {
        const descriptionElement = document.querySelector('#step-description');
        if (descriptionElement && config.description) {
            descriptionElement.style.opacity = '0';
            setTimeout(() => {
                descriptionElement.textContent = config.description;
                descriptionElement.style.opacity = '1';
            }, 300);
        }
    }

    /**
     * 高亮当前步骤
     */
    highlightCurrentStep(steps, currentIndex) {
        steps.forEach((step, index) => {
            if (index === currentIndex) {
                step.classList.add('active');
                step.style.opacity = '1';
                step.style.transform = 'translateX(0)';
            } else {
                step.classList.remove('active');
                step.style.opacity = '0.6';
                step.style.transform = 'translateX(-20px)';
            }
        });
    }

    /**
     * 触发第二章动画
     */
    triggerChapter2Animation(section, index) {
        const sectionId = section.id;
        
        switch(sectionId) {
            case 'industrial-revolution':
                this.animateIndustrialRevolution(section);
                break;
            case 'science-dawn':
                this.animateScienceDawn(section);
                break;
            case 'modern-disasters':
                this.animateModernDisasters(section);
                break;
        }
    }

    /**
     * 工业革命动画
     */
    animateIndustrialRevolution(section) {
        const chartContainer = section.querySelector('#dual-axis-chart');
        if (chartContainer && window.globalData && window.globalData.lifeExpectancy) {
            // 触发双Y轴图表创建
            if (window.ChartsModule) {
                window.ChartsModule.createChapter2Chart(chartContainer, window.globalData.lifeExpectancy);
            }
        }

        // 动画显示文本内容
        const textElements = section.querySelectorAll('.fade-in');
        textElements.forEach((element, index) => {
            setTimeout(() => {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, index * 200);
        });
    }

    /**
     * 科学曙光动画
     */
    animateScienceDawn(section) {
        const breakthroughs = section.querySelectorAll('.breakthrough-item');
        
        breakthroughs.forEach((item, index) => {
            setTimeout(() => {
                item.style.opacity = '1';
                item.style.transform = 'scale(1) translateY(0)';
                
                // 添加脉冲效果
                item.style.animation = 'pulse 2s ease-in-out';
            }, index * 300);
        });

        // 显示分子结构动画
        const moleculeContainer = section.querySelector('.molecule-animation');
        if (moleculeContainer) {
            setTimeout(() => {
                moleculeContainer.style.opacity = '1';
                moleculeContainer.style.transform = 'rotate(360deg) scale(1)';
            }, 1000);
        }
    }

    /**
     * 现代灾难动画
     */
    animateModernDisasters(section) {
        const chartContainer = section.querySelector('#disasters-chart');
        if (!chartContainer) return;

        // 创建多国对比图表
        this.createDisastersChart(chartContainer);
    }

    /**
     * 创建灾难时期图表
     */
    createDisastersChart(container) {
        if (!window.globalData || !window.globalData.lifeExpectancy) return;

        d3.select(container).selectAll("*").remove();

        const margin = {top: 20, right: 30, bottom: 40, left: 50};
        const width = container.clientWidth - margin.left - margin.right;
        const height = 300 - margin.top - margin.bottom;

        const svg = d3.select(container)
            .append("svg")
            .attr("width", width + margin.left + margin.right)
            .attr("height", height + margin.top + margin.bottom);

        const g = svg.append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // 模拟多国数据
        const countries = ['美国', '英国', '法国', '德国'];
        const colors = ['#B87333', '#A0522D', '#8B4513', '#D2691E'];
        
        const xScale = d3.scaleLinear()
            .domain([1900, 1950])
            .range([0, width]);

        const yScale = d3.scaleLinear()
            .domain([40, 75])
            .range([height, 0]);

        // 添加坐标轴
        g.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));

        g.append("g")
            .call(d3.axisLeft(yScale));

        // 为每个国家创建数据和线条
        countries.forEach((country, index) => {
            const countryData = [];
            for (let year = 1900; year <= 1950; year++) {
                let lifeExp = 50 + index * 5 + (year - 1900) * 0.3;
                
                // 添加1918年流感和战争的影响
                if (year === 1918) lifeExp -= 15;
                if (year >= 1939 && year <= 1945) lifeExp -= 8;
                
                countryData.push({Year: year, lifeExp: lifeExp});
            }

            const line = d3.line()
                .x(d => xScale(d.Year))
                .y(d => yScale(d.lifeExp))
                .curve(d3.curveMonotoneX);

            // 添加线条路径
            const path = g.append("path")
                .datum(countryData)
                .attr("fill", "none")
                .attr("stroke", colors[index])
                .attr("stroke-width", 2)
                .attr("d", line)
                .attr("opacity", 0);

            // 动画显示线条
            const totalLength = path.node().getTotalLength();
            path.attr("stroke-dasharray", totalLength + " " + totalLength)
                .attr("stroke-dashoffset", totalLength)
                .transition()
                .duration(2000)
                .delay(index * 500)
                .attr("stroke-dashoffset", 0)
                .attr("opacity", 1);
        });

        // 添加1918年标记
        g.append("line")
            .attr("x1", xScale(1918))
            .attr("x2", xScale(1918))
            .attr("y1", 0)
            .attr("y2", height)
            .attr("stroke", "#C8102E")
            .attr("stroke-width", 2)
            .attr("stroke-dasharray", "5,5")
            .attr("opacity", 0)
            .transition()
            .duration(500)
            .delay(3000)
            .attr("opacity", 1);

        g.append("text")
            .attr("x", xScale(1918) + 5)
            .attr("y", 20)
            .attr("font-size", "12px")
            .attr("font-weight", "bold")
            .attr("fill", "#C8102E")
            .text("1918年流感大流行")
            .attr("opacity", 0)
            .transition()
            .duration(500)
            .delay(3000)
            .attr("opacity", 1);

        // 添加战争阴影区域
        g.append("rect")
            .attr("x", xScale(1939))
            .attr("y", 0)
            .attr("width", xScale(1945) - xScale(1939))
            .attr("height", height)
            .attr("fill", "#C8102E")
            .attr("opacity", 0)
            .transition()
            .duration(1000)
            .delay(4000)
            .attr("opacity", 0.2);

        g.append("text")
            .attr("x", (xScale(1939) + xScale(1945)) / 2)
            .attr("y", height / 2)
            .attr("text-anchor", "middle")
            .attr("font-size", "14px")
            .attr("font-weight", "bold")
            .attr("fill", "#C8102E")
            .text("两次世界大战")
            .attr("opacity", 0)
            .transition()
            .duration(500)
            .delay(4500)
            .attr("opacity", 1);
    }

    /**
     * 更新工业化图表
     */
    updateIndustrialChart(container, stepIndex) {
        if (!window.globalData || !window.globalData.globalAvg) return;

        // 清除之前的高亮
        d3.select(container).selectAll('.highlight-area').remove();
        d3.select(container).selectAll('.event-annotation').remove();

        const svg = d3.select(container).select('svg');
        if (svg.empty()) {
            // 如果图表不存在，创建工业化图表
            this.createIndustrialChart(container);
            return;
        }

        const g = svg.select('g');
        const width = container.clientWidth - 100;
        const height = 300;

        // 创建比例尺
        const xScale = d3.scaleLinear()
            .domain([1800, 1949])
            .range([0, width]);

        const yScale = d3.scaleLinear()
            .domain([25, 65])
            .range([height, 0]);

        // 根据步骤添加不同的高亮和标注
        if (stepIndex === 0) {
            // 工业化初期（1800-1850）
            g.append('rect')
                .attr('class', 'highlight-area')
                .attr('x', xScale(1800))
                .attr('y', 0)
                .attr('width', xScale(1850) - xScale(1800))
                .attr('height', height)
                .attr('fill', '#8B4513')
                .attr('opacity', 0)
                .transition()
                .duration(800)
                .attr('opacity', 0.2);

            // 添加工业革命标注
            const annotation = g.append('g')
                .attr('class', 'event-annotation')
                .attr('opacity', 0);

            annotation.append('text')
                .attr('x', xScale(1825))
                .attr('y', 50)
                .attr('text-anchor', 'middle')
                .attr('font-size', '12px')
                .attr('font-weight', 'bold')
                .attr('fill', '#8B4513')
                .text('工业革命初期');

            annotation.transition()
                .duration(600)
                .attr('opacity', 1);

        } else if (stepIndex === 1) {
            // 公共卫生觉醒期（1850-1949）
            g.append('rect')
                .attr('class', 'highlight-area')
                .attr('x', xScale(1850))
                .attr('y', 0)
                .attr('width', xScale(1949) - xScale(1850))
                .attr('height', height)
                .attr('fill', '#228B22')
                .attr('opacity', 0)
                .transition()
                .duration(800)
                .attr('opacity', 0.2);

            // 添加公共卫生改革标注
            const annotation = g.append('g')
                .attr('class', 'event-annotation')
                .attr('opacity', 0);

            annotation.append('text')
                .attr('x', xScale(1900))
                .attr('y', 50)
                .attr('text-anchor', 'middle')
                .attr('font-size', '12px')
                .attr('font-weight', 'bold')
                .attr('fill', '#228B22')
                .text('公共卫生改革');

            annotation.transition()
                .duration(600)
                .attr('opacity', 1);
        }
    }

    /**
     * 更新灾难图表
     */
    updateDisasterChart(container, stepIndex) {
        if (!window.globalData || !window.globalData.globalAvg) return;

        // 清除之前的高亮
        d3.select(container).selectAll('.highlight-area').remove();
        d3.select(container).selectAll('.event-annotation').remove();

        const svg = d3.select(container).select('svg');
        if (svg.empty()) {
            // 如果图表不存在，创建灾难图表
            this.createDisasterChart(container);
            return;
        }

        const g = svg.select('g');
        const width = container.clientWidth - 100;
        const height = 300;

        // 创建比例尺
        const xScale = d3.scaleLinear()
            .domain([1900, 1949])
            .range([0, width]);

        const yScale = d3.scaleLinear()
            .domain([25, 65])
            .range([height, 0]);

        // 根据步骤添加不同的灾难标注
        if (stepIndex === 0) {
            // 1918年西班牙流感
            const annotation = g.append('g')
                .attr('class', 'event-annotation')
                .attr('opacity', 0);

            annotation.append('line')
                .attr('x1', xScale(1918))
                .attr('x2', xScale(1918))
                .attr('y1', yScale(35))
                .attr('y2', yScale(35) - 40)
                .attr('stroke', '#C8102E')
                .attr('stroke-width', 3);

            annotation.append('text')
                .attr('x', xScale(1918))
                .attr('y', yScale(35) - 45)
                .attr('text-anchor', 'middle')
                .attr('font-size', '11px')
                .attr('font-weight', 'bold')
                .attr('fill', '#C8102E')
                .text('1918年西班牙流感');

            annotation.transition()
                .duration(600)
                .attr('opacity', 1);

        } else if (stepIndex === 1) {
            // 两次世界大战
            const annotation1 = g.append('g')
                .attr('class', 'event-annotation')
                .attr('opacity', 0);

            annotation1.append('rect')
                .attr('x', xScale(1914))
                .attr('y', 0)
                .attr('width', xScale(1918) - xScale(1914))
                .attr('height', height)
                .attr('fill', '#8B0000')
                .attr('opacity', 0.3);

            annotation1.append('text')
                .attr('x', xScale(1916))
                .attr('y', 30)
                .attr('text-anchor', 'middle')
                .attr('font-size', '11px')
                .attr('font-weight', 'bold')
                .attr('fill', '#8B0000')
                .text('第一次世界大战');

            const annotation2 = g.append('g')
                .attr('class', 'event-annotation')
                .attr('opacity', 0);

            annotation2.append('rect')
                .attr('x', xScale(1939))
                .attr('y', 0)
                .attr('width', xScale(1945) - xScale(1939))
                .attr('height', height)
                .attr('fill', '#8B0000')
                .attr('opacity', 0.3);

            annotation2.append('text')
                .attr('x', xScale(1942))
                .attr('y', 60)
                .attr('text-anchor', 'middle')
                .attr('font-size', '11px')
                .attr('font-weight', 'bold')
                .attr('fill', '#8B0000')
                .text('第二次世界大战');

            annotation1.transition()
                .duration(600)
                .attr('opacity', 1);

            annotation2.transition()
                .duration(600)
                .delay(300)
                .attr('opacity', 1);
        }
    }

    /**
     * 创建工业化图表
     */
    createIndustrialChart(container) {
        if (!window.globalData || !window.globalData.globalAvg) return;

        // 过滤1800-1949年数据
        const filteredData = window.globalData.globalAvg.filter(d => d.Year >= 1800 && d.Year <= 1949);

        // 清空容器
        d3.select(container).selectAll("*").remove();

        const margin = {top: 20, right: 30, bottom: 40, left: 60};
        const width = container.clientWidth - margin.left - margin.right;
        const height = container.clientHeight - margin.top - margin.bottom;

        const svg = d3.select(container)
            .append("svg")
            .attr("width", width + margin.left + margin.right)
            .attr("height", height + margin.top + margin.bottom);

        const g = svg.append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // 设置比例尺
        const xScale = d3.scaleLinear()
            .domain([1800, 1949])
            .range([0, width]);

        const yScale = d3.scaleLinear()
            .domain([25, 65])
            .range([height, 0]);

        // 创建线条生成器
        const line = d3.line()
            .x(d => xScale(d.Year))
            .y(d => yScale(d['Global Average Life Expectancy']))
            .curve(d3.curveMonotoneX);

        // 添加坐标轴
        g.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));

        g.append("g")
            .call(d3.axisLeft(yScale));

        // 添加轴标签
        g.append("text")
            .attr("transform", "rotate(-90)")
            .attr("y", 0 - margin.left)
            .attr("x", 0 - (height / 2))
            .attr("dy", "1em")
            .style("text-anchor", "middle")
            .style("font-size", "12px")
            .text("预期人口寿命（岁）");

        g.append("text")
            .attr("transform", `translate(${width / 2}, ${height + margin.bottom})`)
            .style("text-anchor", "middle")
            .style("font-size", "12px")
            .text("年份");

        // 添加线条
        g.append("path")
            .datum(filteredData)
            .attr("fill", "none")
            .attr("stroke", "#B87333")
            .attr("stroke-width", 2)
            .attr("d", line);

        // 添加数据点
        g.selectAll(".dot")
            .data(filteredData)
            .enter().append("circle")
            .attr("class", "dot")
            .attr("cx", d => xScale(d.Year))
            .attr("cy", d => yScale(d['Global Average Life Expectancy']))
            .attr("r", 3)
            .attr("fill", "#8B4513");
    }

    /**
     * 创建灾难图表
     */
    createDisasterChart(container) {
        if (!window.globalData || !window.globalData.globalAvg) return;

        // 过滤1900-1949年数据
        const filteredData = window.globalData.globalAvg.filter(d => d.Year >= 1900 && d.Year <= 1949);

        // 清空容器
        d3.select(container).selectAll("*").remove();

        const margin = {top: 20, right: 30, bottom: 40, left: 60};
        const width = container.clientWidth - margin.left - margin.right;
        const height = container.clientHeight - margin.top - margin.bottom;

        const svg = d3.select(container)
            .append("svg")
            .attr("width", width + margin.left + margin.right)
            .attr("height", height + margin.top + margin.bottom);

        const g = svg.append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // 设置比例尺
        const xScale = d3.scaleLinear()
            .domain([1900, 1949])
            .range([0, width]);

        const yScale = d3.scaleLinear()
            .domain([25, 65])
            .range([height, 0]);

        // 创建线条生成器
        const line = d3.line()
            .x(d => xScale(d.Year))
            .y(d => yScale(d['Global Average Life Expectancy']))
            .curve(d3.curveMonotoneX);

        // 添加坐标轴
        g.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));

        g.append("g")
            .call(d3.axisLeft(yScale));

        // 添加轴标签
        g.append("text")
            .attr("transform", "rotate(-90)")
            .attr("y", 0 - margin.left)
            .attr("x", 0 - (height / 2))
            .attr("dy", "1em")
            .style("text-anchor", "middle")
            .style("font-size", "12px")
            .text("预期人口寿命（岁）");

        g.append("text")
            .attr("transform", `translate(${width / 2}, ${height + margin.bottom})`)
            .style("text-anchor", "middle")
            .style("font-size", "12px")
            .text("年份");

        // 添加线条
        g.append("path")
            .datum(filteredData)
            .attr("fill", "none")
            .attr("stroke", "#C8102E")
            .attr("stroke-width", 2)
            .attr("d", line);

        // 添加数据点
        g.selectAll(".dot")
            .data(filteredData)
            .enter().append("circle")
            .attr("class", "dot")
            .attr("cx", d => xScale(d.Year))
            .attr("cy", d => yScale(d['Global Average Life Expectancy']))
            .attr("r", 3)
            .attr("fill", "#8B0000");
    }

    /**
     * 动画显示科学突破
     */
    animateScienceBreakthroughs(section) {
        const items = section.querySelectorAll('.breakthrough-item');
        
        items.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                item.style.transition = 'all 0.6s ease-out';
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            }, index * 200);
        });
    }

    /**
     * 销毁所有观察器
     */
    destroy() {
        this.observers.forEach(observer => {
            observer.disconnect();
        });
        this.observers.clear();
        this.isInitialized = false;
    }

    /**
     * 重新初始化
     */
    reinit() {
        this.destroy();
        setTimeout(() => {
            this.init();
        }, 100);
    }
}

// 创建全局实例
window.scrollytellingManager = new ScrollytellingManager();

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟初始化，确保其他模块已加载
    setTimeout(() => {
        window.scrollytellingManager.init();
    }, 1000);
});

// 窗口大小改变时重新初始化
window.addEventListener('resize', debounce(() => {
    window.scrollytellingManager.reinit();
}, 500));

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 导出滚动式叙事管理器
window.ScrollytellingModule = {
    manager: window.scrollytellingManager
};
